export const safeUrl = (url: string, allowData = false): string =>
  /^(https?:|blob:|\/|\.\/|\.\.\/)/i.test(url) ||
  (allowData && /^data:image\/(png|jpe?g|gif|webp|avif);/i.test(url))
    ? url
    : '';
