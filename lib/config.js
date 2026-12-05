// Server-only configuration. Never import this from a client component.

export function getApiConfig() {
  const baseUrl = process.env.PAYLINQ_API_BASE_URL;
  if (!baseUrl) {
    throw new Error("PAYLINQ_API_BASE_URL is not set");
  }
  // e.g. https://live.api.paylinq.example/v1 -> "live"
  const target = new URL(baseUrl).hostname.split(".")[0];
  return { baseUrl, target };
}

export function getProviderSecretKey() {
  const key = process.env.PROVIDER_SECRET_KEY;
  if (!key) {
    throw new Error("PROVIDER_SECRET_KEY is not set");
  }
  return key;
}
