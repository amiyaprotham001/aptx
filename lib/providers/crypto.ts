import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
} from "node:crypto";
import { z } from "zod";

const algorithm = "aes-256-gcm";
const keyringSchema = z.record(z.string(), z.string());

export type EncryptedSecret = {
  ciphertext: string;
  nonce: string;
  tag: string;
  keyVersion: number;
};

function getEncryptionKey(version: number) {
  const encodedKeys = process.env.PROVIDER_ENCRYPTION_KEYS;
  if (!encodedKeys) {
    throw new Error("Provider encryption is not configured.");
  }

  let keyring: Record<string, string>;
  try {
    const parsed: unknown = JSON.parse(encodedKeys);
    const result = keyringSchema.safeParse(parsed);
    if (!result.success) {
      throw new Error("Invalid keyring.");
    }
    keyring = result.data;
  } catch {
    throw new Error("Provider encryption configuration is invalid.");
  }

  const encoded = keyring[String(version)];
  if (typeof encoded !== "string") {
    throw new Error("The provider encryption key version is unavailable.");
  }

  const key = Buffer.from(encoded, "base64");
  if (
    key.byteLength !== 32 ||
    key.toString("base64") !== encoded
  ) {
    throw new Error("Provider encryption configuration is invalid.");
  }

  return key;
}

function getCurrentKeyVersion() {
  const keyVersion = Number(process.env.PROVIDER_ENCRYPTION_KEY_VERSION);
  if (
    !Number.isSafeInteger(keyVersion) ||
    keyVersion < 1 ||
    keyVersion > 32_767
  ) {
    throw new Error("Provider encryption key version is invalid.");
  }
  return keyVersion;
}

function getAssociatedData(userId: string) {
  return Buffer.from(`provider-connection:openai:${userId}`, "utf8");
}

export function encryptProviderSecret(
  plaintext: string,
  userId: string,
): EncryptedSecret {
  const keyVersion = getCurrentKeyVersion();
  const nonce = randomBytes(12);
  const cipher = createCipheriv(
    algorithm,
    getEncryptionKey(keyVersion),
    nonce,
  );
  cipher.setAAD(getAssociatedData(userId));
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);

  return {
    ciphertext: ciphertext.toString("base64"),
    nonce: nonce.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
    keyVersion,
  };
}

export function decryptProviderSecret(
  encrypted: EncryptedSecret,
  userId: string,
): string {
  const decipher = createDecipheriv(
    algorithm,
    getEncryptionKey(encrypted.keyVersion),
    Buffer.from(encrypted.nonce, "base64"),
  );
  decipher.setAAD(getAssociatedData(userId));
  decipher.setAuthTag(Buffer.from(encrypted.tag, "base64"));

  return Buffer.concat([
    decipher.update(Buffer.from(encrypted.ciphertext, "base64")),
    decipher.final(),
  ]).toString("utf8");
}
