/**
 * Formats an unread count for a badge.
 * Returns an empty string for zero or negative counts and caps the label at "9+".
 */
export function formatCount(count: number): string {
  if (count <= 0) return ''
  if (count > 9) return '9+'
  return String(count)
}
