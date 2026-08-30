/**
 * Generate a local-only identifier. It is not intended to be a security
 * token; the timestamp plus random suffix is enough to avoid collisions for
 * the small on-device archive while remaining compatible with older Expo
 * runtimes that may not expose crypto.randomUUID.
 */
export function createId(prefix = 'id'): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '-');
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 12) || '0';
  return `${safePrefix || 'id'}_${timestamp}_${random}`;
}

export function createTalismanId(): string {
  return createId('talisman');
}
