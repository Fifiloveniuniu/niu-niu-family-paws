/** An unauthenticated probe verifies reachability without reading account records. */
export async function checkApiConnection(signal: AbortSignal) {
  const response = await fetch('/api/profile', { cache: 'no-store', signal });
  if (response.status !== 401) throw new Error('API unavailable');
  const body = await response.json();
  if (body.code !== 'unauthenticated') throw new Error('Invalid API response');
  if (import.meta.env.MODE === 'test')
    await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects?key=demo-key', {
      signal,
      cache: 'no-store',
    });
}
