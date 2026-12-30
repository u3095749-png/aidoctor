export interface SafeJsonResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error: string | null;
}

function getFallbackHttpMessage(status: number, contextLabel: string): string {
  if (status === 404) {
    return `The ${contextLabel} endpoint could not be found (HTTP 404). Make sure the backend server is running and try again.`;
  }
  if (status === 429) {
    return `The ${contextLabel} has reached its current usage limit. Please wait a moment and try again.`;
  }
  if (status === 401 || status === 403) {
    return `The ${contextLabel} is not authorized right now. Please check server API key settings.`;
  }
  if (status === 502 || status === 503 || status === 504) {
    return `The ${contextLabel} is temporarily unavailable (HTTP ${status}). Please try again in a moment.`;
  }
  return `Unable to get a valid response from the ${contextLabel} (HTTP ${status}). Please try again.`;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Fetches an API endpoint and safely parses JSON without blindly calling response.json().
 * Handles HTML/plain-text error pages (e.g., 404/502 proxy responses), empty bodies,
 * malformed JSON, network failures, and timeouts.
 */
export async function safeFetchJson<T extends object>(
  url: string,
  options: RequestInit = {},
  config: { timeoutMs?: number; contextLabel?: string } = {},
): Promise<SafeJsonResult<T>> {
  const timeoutMs = config.timeoutMs ?? 30000;
  const contextLabel = config.contextLabel ?? 'server';
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  // Respect an external AbortSignal if provided.
  if (options.signal) {
    if (options.signal.aborted) {
      controller.abort();
    } else {
      options.signal.addEventListener('abort', () => controller.abort(), { once: true });
    }
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const rawText = await res.text();
    const trimmed = rawText.trim();

    if (!trimmed) {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: getFallbackHttpMessage(res.status, contextLabel),
      };
    }

    const looksJson =
      contentType.includes('application/json') ||
      contentType.includes('+json') ||
      trimmed.startsWith('{') ||
      trimmed.startsWith('[');

    if (!looksJson) {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: getFallbackHttpMessage(res.status, contextLabel),
      };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: getFallbackHttpMessage(res.status, contextLabel),
      };
    }

    if (!isPlainObject(parsed)) {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: `Unexpected response format from the ${contextLabel}. Please try again.`,
      };
    }

    if (!res.ok) {
      const serverError =
        typeof parsed.error === 'string' && parsed.error.trim().length > 0
          ? parsed.error.trim()
          : getFallbackHttpMessage(res.status, contextLabel);
      return {
        ok: false,
        status: res.status,
        data: parsed as T,
        error: serverError,
      };
    }

    return {
      ok: true,
      status: res.status,
      data: parsed as T,
      error: null,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        ok: false,
        status: 0,
        data: null,
        error: `The ${contextLabel} took too long to respond. Please try again.`,
      };
    }
    return {
      ok: false,
      status: 0,
      data: null,
      error: `Unable to reach the ${contextLabel} right now. Please check your connection and try again.`,
    };
  } finally {
    window.clearTimeout(timer);
  }
}
