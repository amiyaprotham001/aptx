import { z } from "zod";

const modelListSchema = z.object({
  data: z.array(
    z.object({
      id: z.string().min(1).max(200),
      created: z.number().optional(),
      owned_by: z.string().max(200).optional(),
    }),
  ),
});

export type ProviderModel = {
  id: string;
  created?: number;
  ownedBy?: string;
};

export async function listOpenAIModels(
  apiKey: string,
  options: { fetcher?: typeof fetch; signal?: AbortSignal } = {},
): Promise<ProviderModel[]> {
  const fetcher = options.fetcher ?? fetch;
  const timeoutSignal = AbortSignal.timeout(10_000);
  const response = await fetcher("https://api.openai.com/v1/models", {
    headers: { Authorization: `Bearer ${apiKey}` },
    signal: options.signal
      ? AbortSignal.any([options.signal, timeoutSignal])
      : timeoutSignal,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      response.status === 401 || response.status === 403
        ? "The provider rejected this API key."
        : "The provider model list could not be loaded.",
    );
  }

  const parsed = modelListSchema.safeParse(await response.json());
  if (!parsed.success) {
    throw new Error("The provider returned an unsupported model-list response.");
  }

  return parsed.data.data.map((model) => ({
    id: model.id,
    created: model.created,
    ownedBy: model.owned_by,
  }));
}
