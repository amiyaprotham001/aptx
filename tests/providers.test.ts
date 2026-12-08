import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  decryptProviderSecret,
  encryptProviderSecret,
} from "../lib/providers/crypto";
import { chatRequestSchema } from "../lib/providers/chat-schema";
import { appendOpenAIChatChunk } from "../lib/providers/chat-stream";
import { listOpenAIModels } from "../lib/providers/openai";
import {
  isSameOriginRequest,
  readBoundedJson,
} from "../lib/providers/requests";

const originalKeyring = process.env.PROVIDER_ENCRYPTION_KEYS;
const originalKeyVersion = process.env.PROVIDER_ENCRYPTION_KEY_VERSION;
const originalSiteUrl = process.env.SITE_URL;

beforeEach(() => {
  process.env.PROVIDER_ENCRYPTION_KEY_VERSION = "1";
  process.env.PROVIDER_ENCRYPTION_KEYS = JSON.stringify({
    1: Buffer.alloc(32, 7).toString("base64"),
  });
});

afterEach(() => {
  if (originalKeyring === undefined) {
    delete process.env.PROVIDER_ENCRYPTION_KEYS;
  } else {
    process.env.PROVIDER_ENCRYPTION_KEYS = originalKeyring;
  }
  if (originalKeyVersion === undefined) {
    delete process.env.PROVIDER_ENCRYPTION_KEY_VERSION;
  } else {
    process.env.PROVIDER_ENCRYPTION_KEY_VERSION = originalKeyVersion;
  }
  if (originalSiteUrl === undefined) {
    delete process.env.SITE_URL;
  } else {
    process.env.SITE_URL = originalSiteUrl;
  }
});

describe("provider secret encryption", () => {
  it("encrypts with a fresh nonce and decrypts with the configured key version", () => {
    const first = encryptProviderSecret("test-provider-key-one", "user-one");
    const second = encryptProviderSecret("test-provider-key-one", "user-one");

    expect(first.ciphertext).not.toContain("test-provider-key-one");
    expect(first.nonce).not.toBe(second.nonce);
    expect(decryptProviderSecret(first, "user-one")).toBe("test-provider-key-one");
    expect(() => decryptProviderSecret(first, "user-two")).toThrow();
  });

  it("decrypts older versions while encrypting with the current version", () => {
    const oldSecret = encryptProviderSecret("old-version-secret", "user-one");
    process.env.PROVIDER_ENCRYPTION_KEYS = JSON.stringify({
      1: Buffer.alloc(32, 7).toString("base64"),
      2: Buffer.alloc(32, 9).toString("base64"),
    });
    process.env.PROVIDER_ENCRYPTION_KEY_VERSION = "2";

    const newSecret = encryptProviderSecret("new-version-secret", "user-one");
    expect(oldSecret.keyVersion).toBe(1);
    expect(decryptProviderSecret(oldSecret, "user-one")).toBe("old-version-secret");
    expect(newSecret.keyVersion).toBe(2);
    expect(decryptProviderSecret(newSecret, "user-one")).toBe("new-version-secret");
  });

  it("rejects tampered encrypted data", () => {
    const encrypted = encryptProviderSecret("test-provider-key-two", "user-one");
    expect(() =>
      decryptProviderSecret({
        ...encrypted,
        tag: Buffer.alloc(16, 0).toString("base64"),
      }, "user-one"),
    ).toThrow();
  });
});

describe("OpenAI model adapter", () => {
  it("returns only validated provider model metadata and sends the key server-side", async () => {
    const fetcher: typeof fetch = async (input, init) => {
      expect(input).toBe("https://api.openai.com/v1/models");
      expect(new Headers(init?.headers).get("authorization")).toBe(
        "Bearer test-provider-key",
      );
      return Response.json({
        data: [{ id: "provider-model", created: 1, owned_by: "provider" }],
      });
    };

    await expect(
      listOpenAIModels("test-provider-key", { fetcher }),
    ).resolves.toEqual([
      { id: "provider-model", created: 1, ownedBy: "provider" },
    ]);
  });

  it("does not return raw provider error details", async () => {
    const fetcher: typeof fetch = async () =>
      Response.json(
        { error: { message: "private provider detail" } },
        { status: 401 },
      );

    await expect(
      listOpenAIModels("invalid-provider-key", { fetcher }),
    ).rejects.toThrow("The provider rejected this API key.");
  });
});

describe("workspace request boundaries", () => {
  it("requires explicit billing confirmation and bounds chat messages", () => {
    const baseRequest = {
      model: "provider-model",
      messages: [{ role: "user", content: "Hello" }],
      stream: true,
    };

    expect(
      chatRequestSchema.safeParse({
        ...baseRequest,
        confirmProviderBilling: true,
      }).success,
    ).toBe(true);
    expect(
      chatRequestSchema.safeParse({
        ...baseRequest,
        confirmProviderBilling: false,
      }).success,
    ).toBe(false);
    expect(
      chatRequestSchema.safeParse({
        ...baseRequest,
        messages: Array.from({ length: 21 }, () => ({
          role: "user",
          content: "Hello",
        })),
        confirmProviderBilling: true,
      }).success,
    ).toBe(false);
  });

  describe("OpenAI chat stream parsing", () => {
    it("reassembles content split across network chunks", () => {
      const content: string[] = [];
      const first = appendOpenAIChatChunk(
        "",
        'data: {"choices":[{"delta":{"content":"Hel',
        (value) => content.push(value),
      );
      const remainder = appendOpenAIChatChunk(
        first,
        'lo"}}]}\n\ndata: [DONE]\n\n',
        (value) => content.push(value),
      );

      expect(content.join("")).toBe("Hello");
      expect(remainder).toBe("");
    });

    it("surfaces malformed provider events instead of silently dropping them", () => {
      expect(() =>
        appendOpenAIChatChunk("", "data: {invalid}\n\n", () => undefined),
      ).toThrow("The provider returned malformed streaming data.");
    });
  });

  it("accepts only the configured same-site origin", () => {
    process.env.SITE_URL = "https://hub.example";

    expect(
      isSameOriginRequest(
        new Request("https://hub.example/api/workspace/chat", {
          method: "POST",
          headers: { Origin: "https://hub.example" },
        }),
      ),
    ).toBe(true);
    expect(
      isSameOriginRequest(
        new Request("https://hub.example/api/workspace/chat", {
          method: "POST",
          headers: { Origin: "https://attacker.example" },
        }),
      ),
    ).toBe(false);
  });

  it("rejects request bodies over the configured byte limit", async () => {
    const request = new Request("https://hub.example/api/workspace/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": String(65 * 1024),
      },
      body: JSON.stringify({ value: "oversized" }),
    });

    await expect(readBoundedJson(request)).resolves.toBeNull();
  });
});
