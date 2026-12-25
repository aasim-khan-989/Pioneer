import type { ApiErrorBody } from './api-types';

/** Error raised for any non-2xx API response, timeout or network failure. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string> | undefined;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }

  /** True when the server could not be reached at all. */
  get isNetwork(): boolean {
    return this.status === 0;
  }
}

/** Base URL of the API. Empty means "same origin" (dev proxy or single-host deploy). */
const BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
const TIMEOUT_MS = 12_000;

export interface ApiOptions extends Omit<RequestInit, 'body'> {
  /** JSON-serialised automatically. */
  body?: unknown;
  timeoutMs?: number;
}

/** Calls the API and unwraps the JSON body. Throws ApiError on failure. */
export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { body, timeoutMs = TIMEOUT_MS, headers, signal, ...rest } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort);

  try {
    const response = await fetch(`${BASE}/api${path}`, {
      ...rest,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const payload: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      const error = (payload as ApiErrorBody | null)?.error;
      throw new ApiError(
        response.status,
        error?.code ?? 'REQUEST_FAILED',
        error?.message ?? `The request failed (HTTP ${response.status}).`,
        error?.fields,
      );
    }
    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (signal?.aborted) throw new ApiError(0, 'ABORTED', 'The request was cancelled.');
    throw new ApiError(0, 'NETWORK_ERROR', 'We could not reach the server. Please check your connection and try again.');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}
