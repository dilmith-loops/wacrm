/**
 * Helpers for deploying under an optional subpath (e.g. `NEXT_PUBLIC_BASE_PATH=/wacrm`).
 *
 * Next.js automatically prepends `basePath` to `<Link>`, `router.push()`, and
 * `next/navigation` `redirect()`, and strips it from `usePathname()` and
 * `middleware` `nextUrl.pathname`. Everything outside those — browser
 * `fetch('/api/...')`, `window.location.href`, external redirect URLs handed to
 * Supabase or Meta, raw `Response` `Location` headers, `public/` asset URLs,
 * and browser media element `src` attributes pointing at `/api/media/*` or
 * `/api/whatsapp/media/*` — must prepend `BASE_PATH` explicitly.
 */

export function normalizeBasePath(raw: string | undefined): string {
  if (!raw) return "";
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed || trimmed === "/") return "";
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export const BASE_PATH = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH);

/**
 * Prefix an app-internal root-relative path with `basePath` (defaults to `BASE_PATH`).
 *
 * Leaves external URLs (`https://...`, `blob:`, `data:`, `//...`), empty
 * strings, and paths that already include `basePath` unchanged.
 */
export function withBasePath(path: string, basePath: string = BASE_PATH): string {
  if (!basePath || !path) return path;
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (
    path === basePath ||
    path.startsWith(`${basePath}/`) ||
    path.startsWith(`${basePath}?`) ||
    path.startsWith(`${basePath}#`)
  ) {
    return path;
  }
  return path === "/" ? basePath : `${basePath}${path}`;
}

/**
 * Strip `basePath` from a browser `location.pathname` (or proxy media path) so
 * route/prefix comparisons stay canonical regardless of deployment subpath.
 */
export function stripBasePath(pathname: string, basePath: string = BASE_PATH): string {
  if (!basePath) return pathname;
  if (pathname === basePath) return "/";
  if (pathname.startsWith(`${basePath}/`)) return pathname.slice(basePath.length);
  return pathname;
}
