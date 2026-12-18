// Read-only GET to WordPress that is gentle with the shared host.
// - The same URL asked for at the same moment (e.g. many blog pages being built) is fetched once.
// - When the server is busy (503 / 429) we wait and try again.

const RETRY_STATUS = new Set([429, 502, 503, 504]);
const DELAYS_MS = [1000, 3000, 6000, 12000, 20000];
const inFlight = new Map<string, Promise<Response>>();

async function fetchWithRetry(url: string, init?: RequestInit): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, init);
      if (!RETRY_STATUS.has(res.status) || attempt >= DELAYS_MS.length) return res;
    } catch (err) {
      if (attempt >= DELAYS_MS.length) throw err;
    }
    await new Promise((r) => setTimeout(r, DELAYS_MS[attempt]));
  }
}

export async function wpFetch(url: string, init?: RequestInit): Promise<Response> {
  const key = `${url}|${JSON.stringify(init?.headers ?? {})}`;
  let pending = inFlight.get(key);
  if (!pending) {
    pending = fetchWithRetry(url, init).finally(() => inFlight.delete(key));
    inFlight.set(key, pending);
  }
  return (await pending).clone();
}
