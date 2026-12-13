export interface WarGridOverlay {
  readonly id: string;
  readonly rowId: string;
  readonly field?: string;
  readonly content: string;
  readonly mode: 'always' | 'hover' | 'marker';
}

/** Notes overlays on cells or rows with display modes and click events. */
export function createGridOverlays(
  onOverlayClick?: (o: WarGridOverlay) => void,
) {
  let overlays: WarGridOverlay[] = [];
  return {
    addOverlay(o: WarGridOverlay) {
      overlays = [...overlays.filter((x) => x.id !== o.id), o];
    },
    removeOverlay(id: string) {
      overlays = overlays.filter((o) => o.id !== id);
    },
    getOverlays: (rowId: string, field?: string) =>
      overlays.filter(
        (o) =>
          o.rowId === rowId && (o.field === undefined || o.field === field),
      ),
    isVisible: (o: WarGridOverlay, hovered: boolean) =>
      o.mode === 'always' || (o.mode === 'hover' && hovered),
    click(id: string) {
      const o = overlays.find((x) => x.id === id);
      if (o) onOverlayClick?.(o);
    },
  };
}
