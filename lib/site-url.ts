import { z } from "zod";

const urlSchema = z.string().url();

export function parseSiteOrigin(value: unknown) {
  const parsed = urlSchema.safeParse(value);
  if (!parsed.success) {
    return null;
  }

  const url = new URL(parsed.data);
  if (
    (url.protocol !== "http:" && url.protocol !== "https:") ||
    url.username.length > 0 ||
    url.password.length > 0
  ) {
    return null;
  }

  return url.origin;
}

export function getSiteOrigin() {
  return parseSiteOrigin(process.env.SITE_URL);
}
