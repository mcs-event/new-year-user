// Backend (NestJS) API-тай холбогдох туслах функцүүд

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';
//ss
/** HTTP статусыг хамт хадгалдаг алдаа (401 гэх мэтийг ялгахад) */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message?: string,
  ) {
    super(message ?? `API алдаа: ${status}`);
  }
}

/**
 * Токентой хүсэлт 401 авбал (нууц үг солигдож токен хүчингүй болсон, хугацаа дууссан г.м.)
 * SessionProvider энэ үйл явдлыг сонсоод шууд гаргана.
 */
export const SESSION_REJECTED = 'mcstn:session-rejected';
export function reportStatus(status: number, hadToken: boolean) {
  if (status === 401 && hadToken && typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SESSION_REJECTED));
  }
}

const authHeader = (token?: string): Record<string, string> =>
  token ? { Authorization: `Bearer ${token}` } : {};

async function parse<T>(res: Response, hadToken: boolean): Promise<T> {
  if (!res.ok) {
    reportStatus(res.status, hadToken);
    let message: string | undefined;
    try {
      message = ((await res.json()) as { message?: string }).message;
    } catch {
      // body JSON биш байж болно
    }
    throw new ApiError(res.status, message);
  }
  return res.json() as Promise<T>;
}

export async function apiGet<T>(path: string, token?: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: authHeader(token),
    cache: 'no-store',
  });
  return parse<T>(res, !!token);
}

export async function apiPost<T>(
  path: string,
  body: unknown,
  token?: string,
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader(token) },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  return parse<T>(res, !!token);
}
