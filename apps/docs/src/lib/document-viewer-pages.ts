/** A decoder with drawn demo pages, text, an annotation and a form field. */
export function demoPagesDecoder(
  options: {
    pages?: number;
    width?: number;
    height?: number;
    /** Milliseconds a full render takes; read on every paint, so demos can change it. */
    delay?: number;
    /** Milliseconds of parsing per page; the main thread blocks for that long unless a worker parses. */
    heavy?: number;
  } = {},
): Record<string, unknown> {
  const pageCount = options.pages ?? 3;
  const width = options.width ?? 300;
  const height = options.height ?? 180;
  return {
    name: 'demo-pages',
    formats: ['pdf'],
    priority: 100,
    open: () =>
      Promise.resolve({
        pageCount,
        dispose: () => undefined,
        getPage: (index: number) =>
          Promise.resolve({
            width,
            height,
            parse: () => {
              const end = performance.now() + (options.heavy ?? 0);
              while (performance.now() < end) {
                /* simulated parsing work */
              }
            },
            workerPayload: () => ({ ms: options.heavy ?? 0 }),
            paint: async (c: {
              ctx: CanvasRenderingContext2D;
              smoothing: boolean;
              canvas: HTMLCanvasElement;
            }) => {
              if (options.delay && c.canvas.className !== 'preview')
                await new Promise((r) => setTimeout(r, options.delay));
              c.ctx.imageSmoothingEnabled = c.smoothing;
              c.ctx.fillStyle = 'CanvasText';
              c.ctx.globalAlpha = 0.06;
              c.ctx.fillRect(0, 0, width, height);
              c.ctx.globalAlpha = 0.8;
              c.ctx.font = '16px sans-serif';
              c.ctx.fillText(`Page ${index + 1} of ${pageCount}`, 20, 40);
            },
            getTextItems: () => [
              {
                text: `Page ${index + 1} of ${pageCount}`,
                x: 20,
                y: 26,
                width: 140,
                height: 18,
              },
            ],
            getAnnotations: () => [
              { type: 'highlight', x: 20, y: 26, width: 140, height: 18 },
            ],
            getFormFields: () => [
              {
                name: `name-${index + 1}`,
                type: 'text',
                x: 20,
                y: 90,
                width: 160,
                height: 22,
              },
            ],
          }),
      }),
  };
}
