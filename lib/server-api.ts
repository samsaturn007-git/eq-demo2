import { cookies, headers } from "next/headers";

type ApiResult<T> = {
  data: T | null;
  error: string | null;
  status: number;
};

async function getBaseUrl(): Promise<string> {
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const protocol = headerStore.get("x-forwarded-proto") ?? "http";

  if (host) {
    return `${protocol}://${host}`;
  }

  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

export async function apiGet<T>(path: string): Promise<ApiResult<T>> {
  const baseUrl = await getBaseUrl();
  const cookieHeader = (await cookies()).toString();

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: "GET",
      cache: "no-store",
      headers: cookieHeader
        ? {
            cookie: cookieHeader
          }
        : undefined
    });

    const payload = (await response.json().catch(() => null)) as
      | (T & { error?: string })
      | { error?: string }
      | null;

    if (!response.ok) {
      return {
        data: null,
        error: payload?.error ?? `Request failed (${response.status})`,
        status: response.status
      };
    }

    return {
      data: (payload as T) ?? null,
      error: null,
      status: response.status
    };
  } catch {
    return {
      data: null,
      error: "Unable to reach API route",
      status: 500
    };
  }
}
