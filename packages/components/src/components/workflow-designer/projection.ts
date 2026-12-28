/** From units of the diagram to pixels of the area that holds the canvas. */
export interface Projection {
  readonly main: HTMLElement;
  readonly zoom: number;
  getX(x: number): number;
  getY(y: number): number;
}

type Canvas = HTMLElement & {
  clientToModel(point: { x: number; y: number }): { x: number; y: number };
};

/** How the canvas of a designer is placed now; undefined without one. */
export function getProjection(root: ParentNode): Projection | undefined {
  const main = root.querySelector<HTMLElement>('.main');
  const canvas = root.querySelector<Canvas>('war-diagram');
  if (!main || !canvas) return undefined;
  const zero = canvas.clientToModel({ x: 0, y: 0 });
  if (!zero) return undefined;
  const scale = (canvas.clientToModel({ x: 100, y: 0 }).x - zero.x) / 100;
  const base = main.getBoundingClientRect();
  return {
    main,
    zoom: 1 / scale,
    getX: (x) => (x - zero.x) / scale - base.left,
    getY: (y) => (y - zero.y) / scale - base.top,
  };
}
