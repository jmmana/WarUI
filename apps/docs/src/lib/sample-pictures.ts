/** Small drawn landscapes, so image examples need no downloads. */
export function picture(
  name: string,
  hue: number,
  options: { night?: boolean; width?: number; height?: number } = {},
): string {
  const { night = false, width = 800, height = 500 } = options;
  const light = (n: number) => (night ? n / 3 : n);
  const colour = (shift: number, l: number) =>
    `hsl(${(hue + shift) % 360} 55% ${light(l)}%)`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice"><rect width="800" height="500" fill="${colour(0, 75)}"/><circle cx="620" cy="110" r="55" fill="${colour(180, 85)}"/><path d="M0 340L170 170L330 330L500 190L800 380V500H0Z" fill="${colour(20, 45)}"/><path d="M0 400Q200 330 400 400T800 390V500H0Z" fill="${colour(40, 30)}"/><text x="30" y="60" font-family="sans-serif" font-size="36" fill="${colour(0, 15)}">${name}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
