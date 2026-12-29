/**
 * Client-side SHA-256 helper ONLY for Local Demo Authentication mode.
 *
 * Security notice: hashing in the browser does NOT provide real backend security
 * because localStorage and client code are controlled by the user's browser.
 * For real security, configure Supabase Auth via .env.local.
 */
export async function hashDemoPassword(password: string, salt = 'bloop-demo-salt-v1'): Promise<string> {
  const input = `${salt}:${password}`
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input)
    const digest = await crypto.subtle.digest('SHA-256', encoded)
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  // Minimal deterministic fallback for non-secure contexts
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i)
    hash |= 0
  }
  return `fallback-${Math.abs(hash).toString(16)}`
}

