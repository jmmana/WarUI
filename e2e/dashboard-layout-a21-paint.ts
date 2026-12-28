/** Reading painted colours, for the pixel and contrast proofs. */
import type { Page } from '@playwright/test';

/** The colour of one pixel of the page. */
export async function pixel(page: Page, x: number, y: number): Promise<string> {
  const shot = await page.screenshot({
    clip: { x: Math.round(x), y: Math.round(y), width: 1, height: 1 },
  });
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const context = document.createElement('canvas').getContext('2d')!;
    context.drawImage(image, 0, 0);
    return context.getImageData(0, 0, 1, 1).data.slice(0, 3).join();
  }, shot.toString('base64'));
}

/** WCAG ratio of CSS colours painted one over the other, on a canvas. */
export const ratio = (page: Page, text: string, layers: string[]) =>
  page.evaluate(
    ([fg, under]) => {
      const context = document
        .createElement('canvas')
        .getContext('2d', { willReadFrequently: true })!;
      const paint = (color: string) => {
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
      };
      const read = () => {
        const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map(
          (v) => {
            const c = v / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          },
        );
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      for (const color of under as string[]) paint(color);
      const back = read();
      paint(fg as string);
      const front = read();
      return (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05);
    },
    [text, layers] as const,
  );
