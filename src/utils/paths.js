// The site is served under a sub-path (e.g. https://newhorizonindia.edu/extra-curricular/literary-club/).
// It is set by BASE_PATH in the .env file; vite.config.mjs turns it into
// import.meta.env.BASE_URL at build time. Do not hard-code the path anywhere else.

export const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, ''); // '' when served at root

// Prefix a root-relative URL ("/api/...", "/uploads/...") with the sub-path.
// External URLs (https://...), protocol-relative (//...), data:/blob: URLs and
// already-prefixed URLs are returned unchanged.
export const withBase = (url) => {
  if (!url || typeof url !== 'string') return url;
  if (!url.startsWith('/') || url.startsWith('//')) return url;
  if (BASE_PATH && (url === BASE_PATH || url.startsWith(BASE_PATH + '/'))) return url;
  return BASE_PATH + url;
};
