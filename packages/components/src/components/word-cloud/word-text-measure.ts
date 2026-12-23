
let context: CanvasRenderingContext2D | null | undefined;

export function createTextMeasurer(family: string, weight: number) {
  return (text: string, size: number): number => {
    if (context === undefined) {
      try {
        context = document.createElement('canvas').getContext('2d');
      } catch {
        context = null;
      }
    }
    if (context && typeof context.measureText === 'function') {
      context.font = `${weight} ${size}px ${family}`;
      const width = context.measureText(text).width;
      if (width > 0) return width;
    }
    return [...text].length * size * 0.56;
  };
}
