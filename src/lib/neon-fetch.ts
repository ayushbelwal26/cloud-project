import dns from "node:dns/promises";
import https from "node:https";

const PUBLIC_DNS_SERVERS = ["8.8.8.8", "1.1.1.1"];

function isDnsFailure(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  const cause = "cause" in error ? error.cause : error;
  if (!cause || typeof cause !== "object" || !("code" in cause)) {
    return false;
  }

  return cause.code === "ENOTFOUND" || cause.code === "EAI_AGAIN";
}

async function resolveWithPublicDns(hostname: string): Promise<string> {
  const resolver = new dns.Resolver();
  resolver.setServers(PUBLIC_DNS_SERVERS);
  const addresses = await resolver.resolve4(hostname);
  if (!addresses[0]) {
    throw new Error(`Could not resolve ${hostname} with public DNS.`);
  }
  return addresses[0];
}

function headersToObject(headers: HeadersInit | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  new Headers(headers).forEach((value, key) => {
    result[key] = value;
  });
  return result;
}

function requestOverHttps(
  url: URL,
  ipAddress: string,
  init?: RequestInit,
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const headers = headersToObject(init?.headers);
    headers.Host = url.hostname;

    const request = https.request(
      {
        host: ipAddress,
        servername: url.hostname,
        path: `${url.pathname}${url.search}`,
        method: init?.method ?? "GET",
        headers,
      },
      (response) => {
        const chunks: Buffer[] = [];
        response.on("data", (chunk) => {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        });
        response.on("end", () => {
          const responseHeaders = new Headers();
          for (const [key, value] of Object.entries(response.headers)) {
            if (typeof value === "string") {
              responseHeaders.set(key, value);
            } else if (Array.isArray(value)) {
              responseHeaders.set(key, value.join(", "));
            }
          }

          resolve(
            new Response(Buffer.concat(chunks), {
              status: response.statusCode ?? 500,
              headers: responseHeaders,
            }),
          );
        });
      },
    );

    request.on("error", reject);

    if (typeof init?.body === "string") {
      request.write(init.body);
    } else if (init?.body) {
      request.write(String(init.body));
    }

    request.end();
  });
}

export async function neonFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch (error) {
    if (!isDnsFailure(error)) {
      throw error;
    }

    const url = new URL(
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url,
    );
    const ipAddress = await resolveWithPublicDns(url.hostname);
    return requestOverHttps(url, ipAddress, init);
  }
}
