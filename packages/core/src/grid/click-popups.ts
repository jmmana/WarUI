export type PopupTarget =
  | { readonly kind: 'cell'; readonly rowId: string; readonly columnId: string }
  | { readonly kind: 'row'; readonly rowId: string }
  | { readonly kind: 'header'; readonly columnId: string }
  | { readonly kind: 'group'; readonly groupId: string };

export interface PopupRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export type PopupContent = string | Promise<string>;

export interface PopupState {
  readonly target: PopupTarget;
  readonly content: string | null;
  readonly loading: boolean;
  readonly error: string | null;
  readonly position: { readonly left: number; readonly top: number };
}

export interface ClickPopupsOptions {
  readonly viewport: () => { width: number; height: number };
  readonly size?: { width: number; height: number };
  readonly rtl?: boolean;
  readonly stacking?: boolean;
  readonly closeOnScroll?: boolean;
  readonly onPopupOpen?: (target: PopupTarget) => void;
  readonly onPopupClose?: (target: PopupTarget) => void;
  /** Whether the target still exists (row removed, scrolled out of view). */
  readonly exists?: (target: PopupTarget) => boolean;
}

export interface ClickPopups {
  openPopup(
    target: PopupTarget,
    anchor: PopupRect,
    content: PopupContent,
  ): Promise<void>;
  readonly open: () => readonly PopupState[];
  close(target?: PopupTarget): void;
  /** Outside click, Escape or scroll. */
  outsideClick(): void;
  escape(): void;
  scroll(): void;
  /** Re-checks the targets and closes popups whose target is gone. */
  refresh(): void;
}

const same = (a: PopupTarget, b: PopupTarget) =>
  JSON.stringify(a) === JSON.stringify(b);

/** Anchors below the target (start-aligned), flips above and shifts inside the viewport. */
export function placePopup(
  anchor: PopupRect,
  size: { width: number; height: number },
  viewport: { width: number; height: number },
  rtl = false,
): { left: number; top: number } {
  let left = rtl ? anchor.left + anchor.width - size.width : anchor.left;
  let top = anchor.top + anchor.height;
  if (top + size.height > viewport.height)
    top = Math.max(0, anchor.top - size.height);
  left = Math.max(0, Math.min(left, viewport.width - size.width));
  return {
    left,
    top: Math.min(top, Math.max(0, viewport.height - size.height)),
  };
}

export function createClickPopups(options: ClickPopupsOptions): ClickPopups {
  let popups: PopupState[] = [];
  const size = options.size ?? { width: 240, height: 160 };
  const closeOne = (target: PopupTarget) => {
    if (!popups.some((p) => same(p.target, target))) return;
    popups = popups.filter((p) => !same(p.target, target));
    options.onPopupClose?.(target);
  };
  const update = (target: PopupTarget, patch: Partial<PopupState>) => {
    popups = popups.map((p) =>
      same(p.target, target) ? { ...p, ...patch } : p,
    );
  };
  return {
    open: () => popups,
    close(target) {
      if (target) closeOne(target);
      else for (const p of [...popups]) closeOne(p.target);
    },
    outsideClick() {
      this.close();
    },
    escape() {
      this.close();
    },
    scroll() {
      if (options.closeOnScroll) this.close();
    },
    refresh() {
      for (const p of [...popups])
        if (options.exists && !options.exists(p.target)) closeOne(p.target);
    },
    async openPopup(target, anchor, content) {
      if (!options.stacking)
        for (const p of [...popups])
          if (!same(p.target, target)) closeOne(p.target);
      closeOne(target);
      const position = placePopup(
        anchor,
        size,
        options.viewport(),
        options.rtl,
      );
      const loading = typeof content !== 'string';
      popups = [
        ...popups,
        {
          target,
          content: loading ? null : content,
          loading,
          error: null,
          position,
        },
      ];
      options.onPopupOpen?.(target);
      if (loading) {
        try {
          const text = await content;
          if (popups.some((p) => same(p.target, target)))
            update(target, { content: text, loading: false });
        } catch (error) {
          if (popups.some((p) => same(p.target, target)))
            update(target, {
              loading: false,
              error: error instanceof Error ? error.message : 'Failed to load',
            });
        }
      }
    },
  };
}
