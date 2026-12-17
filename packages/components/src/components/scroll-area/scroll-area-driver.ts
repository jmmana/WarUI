/** Test driver for WarScrollArea: reads and drives the viewport without internal selectors. */
import type { WarScrollArea } from './war-scroll-area.js';

export interface WarScrollAreaDriverState {
  scrollTop: number;
  scrollLeft: number;
  scrollHeight: number;
  clientHeight: number;
  progress: number;
  atStart: boolean;
  atEnd: boolean;
  overflowY: boolean;
  overflowX: boolean;
}

/** Dispatches pointerdown, pointermove, and pointerup on the vertical scrollbar thumb. */
async function dragVerticalThumb(area: WarScrollArea, pixels: number, settle: () => Promise<WarScrollAreaDriverState>, describe: () => string) {
      const thumb =
        area.shadowRoot?.querySelector<HTMLElement>('[part~="thumb-y"]');
      if (!thumb)
        throw new Error(`war-scroll-area has no vertical thumb: ${describe()}`);
      const at = thumb.getBoundingClientRect();
      const fire = (type: string, y: number, target: EventTarget) =>
        target.dispatchEvent(
          new PointerEvent(type, {
            clientX: at.x + 1,
            clientY: y,
            pointerId: 1,
            bubbles: true,
            composed: true,
          }),
        );
      fire('pointerdown', at.y + 1, thumb);
      fire('pointermove', at.y + 1 + pixels, thumb.ownerDocument);
      fire('pointerup', at.y + 1 + pixels, thumb.ownerDocument);
      return settle();
}

/** Creates imperative scrollTo/press actions for the scroll area test driver. */
function createDriverActions(area: WarScrollArea, viewport: () => HTMLElement, settle: () => Promise<WarScrollAreaDriverState>, describe: () => string) {
  return {
    async scrollTo(top: number, left = 0) {
      area.scrollTo({ top, left, behavior: 'instant' });
      return settle();
    },
    async scrollToTop() {
      area.scrollToTop();
      return settle();
    },
    async scrollToBottom() {
      area.scrollToBottom();
      return settle();
    },
    /** Scrolls to a fraction (0 to 1) of the scrollable height. */
    async scrollToProgress(progress: number) {
      const v = viewport();
      area.scrollTo({
        top: (v.scrollHeight - v.clientHeight) * progress,
        behavior: 'instant',
      });
      return settle();
    },
    /** Presses a key on the focusable viewport, as a keyboard user would. */
    async press(key: string) {
      viewport().dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
      );
      return settle();
    },
    async dragThumbY(pixels: number) { return dragVerticalThumb(area, pixels, settle, describe); },
  };
}

/** Creates a test driver for WarScrollArea without coupling tests to internal selectors. */
export function createScrollAreaDriver(area: WarScrollArea) {
  const viewport = () => {
    const node =
      area.shadowRoot?.querySelector<HTMLElement>('[part~="viewport"]');
    if (!node) throw new Error('war-scroll-area has not rendered a viewport');
    return node;
  };
  const state = (): WarScrollAreaDriverState => {
    const v = viewport();
    const s = area.getScrollState();
    return {
      scrollTop: area.scrollTop,
      scrollLeft: area.scrollLeft,
      scrollHeight: v.scrollHeight,
      clientHeight: v.clientHeight,
      progress: s.progressY,
      atStart: s.atStart,
      atEnd: s.atEnd,
      overflowY: s.overflowY,
      overflowX: s.overflowX,
    };
  };
  const settle = async () => {
    await area.updateComplete;
    return state();
  };
  /** A failure message that shows the numbers a developer needs. */
  const describe = () => JSON.stringify(state());
  return {
    state,
    describe,
    ...createDriverActions(area, viewport, settle, describe),
    expectAtBottom() { if (!state().atEnd) throw new Error(`not at the end: ${describe()}`); },
  };
}
