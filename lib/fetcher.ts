export interface FetchOptions extends RequestInit {
  timeoutMs?: number;
}

export interface FetchResult<T> {
  data: T;
  ms: number;
  response: Response;
}

export async function fetchWithTiming<T>(input: RequestInfo | URL, init: FetchOptions = {}): Promise<FetchResult<T>> {
  const { timeoutMs = 10000, signal, ...rest } = init;
  const controller = new AbortController();

  const timer = setTimeout(() => {
    controller.abort(new DOMException("Request timed out", "TimeoutError"));
  }, timeoutMs);

  if (signal) {
    if (signal.aborted) {
      controller.abort(signal.reason);
    } else {
      signal.addEventListener("abort", () => controller.abort(signal.reason), { once: true });
    }
  }

  const started = performance.now();

  try {
    const response = await fetch(input, { ...rest, signal: controller.signal });
    const elapsed = performance.now() - started;

    if (!response.ok) {
      const message = await safeReadError(response);
      throw new FetchError(message, response.status, elapsed);
    }

    const data = (await response.json()) as T;
    return { data, ms: elapsed, response };
  } catch (error) {
    if (error instanceof FetchError) {
      throw error;
    }
    if (error instanceof DOMException && (error.name === "AbortError" || error.name === "TimeoutError")) {
      throw new FetchError(error.message, 499);
    }
    throw new FetchError(error instanceof Error ? error.message : "Unknown error", 500);
  } finally {
    clearTimeout(timer);
  }
}

async function safeReadError(response: Response): Promise<string> {
  try {
    const text = await response.text();
    return text || response.statusText;
  } catch (error) {
    return response.statusText;
  }
}

export class FetchError extends Error {
  status: number;
  ms?: number;

  constructor(message: string, status: number, ms?: number) {
    super(message);
    this.name = "FetchError";
    this.status = status;
    this.ms = ms;
  }
}
