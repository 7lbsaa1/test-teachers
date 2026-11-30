// صورة بديلة محلية (SVG مدمجة) بتظهر لو صورة المدرس مش راضية تحمّل
export const FALLBACK_AVATAR =
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgNDAwIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iIzBkMTQyNiIvPjxjaXJjbGUgY3g9IjIwMCIgY3k9IjE1OCIgcj0iNTgiIGZpbGw9IiM3ZGQzZmMiIGZpbGwtb3BhY2l0eT0iLjQ1Ii8+PHBhdGggZD0iTTIwMCAyMzZjLTYwIDAtMTA4IDQwLTEwOCA5MHY3NGgyMTZ2LTc0YzAtNTAtNDgtOTAtMTA4LTkweiIgZmlsbD0iIzdkZDNmYyIgZmlsbC1vcGFjaXR5PSIuNDUiLz48L3N2Zz4=';

// مسارات الصور المحلية (/images/...) لازم تتبع base بتاع Vite عشان تشتغل على GitHub Pages
export const assetUrl = (src) =>
  src && src.startsWith('/') ? `${import.meta.env.BASE_URL}${src.slice(1)}` : src;
