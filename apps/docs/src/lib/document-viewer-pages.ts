/** A decoder with drawn demo pages, text, an annotation and a form field. */
export function demoPagesDecoder(
  options: { pages?: number; width?: number; height?: number } = {},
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
            render: (host: HTMLElement) => {
              const canvas = host.ownerDocument.createElement('canvas');
              canvas.width = width;
              canvas.height = height;
              canvas.style.setProperty('width', '100%');
              canvas.style.setProperty('height', '100%');
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
                ctx.fillRect(0, 0, width, height);
                ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
                ctx.font = '16px sans-serif';
                ctx.fillText(`Page ${index + 1} of ${pageCount}`, 20, 40);
              }
              host.append(canvas);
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
