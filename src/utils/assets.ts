/**
 * Resolves a public asset path (e.g. "/images/anatomy/foo.png")
 * against Vite's configured BASE_URL so assets work both at root ("/")
 * and on subpaths like GitHub Pages ("/testmedlatin/").
 */
export function resolveAssetUrl(path: string): string {
  if (!path) return path;
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  if (normalizedBase !== '/' && path.startsWith(normalizedBase)) {
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${normalizedPath}`;
}
