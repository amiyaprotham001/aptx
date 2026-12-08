const maxBodyBytes = 64 * 1024;

export async function readBoundedJson(request: Request) {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxBodyBytes) {
    return null;
  }

  if (!request.body) {
    return null;
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }

    totalBytes += value.byteLength;
    if (totalBytes > maxBodyBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }

  try {
    const body = Buffer.concat(chunks).toString("utf8");
    return JSON.parse(body) as unknown;
  } catch {
    return null;
  }
}

export function isSameOriginRequest(request: Request) {
  const configuredOrigin = process.env.SITE_URL;
  const requestOrigin = request.headers.get("origin");

  if (!configuredOrigin || !requestOrigin) {
    return false;
  }

  try {
    const siteOrigin = new URL(configuredOrigin);
    const requestUrl = new URL(request.url);
    const origin = requestOrigin ? new URL(requestOrigin) : null;
    return (
      (siteOrigin.protocol === "https:" || siteOrigin.protocol === "http:") &&
      siteOrigin.origin === configuredOrigin &&
      requestUrl.origin === siteOrigin.origin &&
      (origin?.origin === siteOrigin.origin ||
        (!requestOrigin &&
          request.headers.get("sec-fetch-site") === "same-origin"))
    );
  } catch {
    return false;
  }
}
