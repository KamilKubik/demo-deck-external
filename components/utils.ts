/**
 * Extracts the StackBlitz project ID from a full edit URL.
 * Used when building the "Open in StackBlitz" link.
 *
 * @example
 * extractProjectId('https://stackblitz.com/edit/vitejs-vite-burfgft5?file=src%2FApp.tsx')
 * // → 'vitejs-vite-burfgft5'
 */
export function extractProjectId(url: string): string {
  const match = url.match(/stackblitz\.com\/edit\/([^/?#]+)/);
  if (!match?.[1]) {
    throw new Error(`Cannot extract StackBlitz project ID from URL: "${url}"`);
  }
  return match[1];
}
