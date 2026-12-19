import type { WarSliderTestFramework, WarSliderTestableElement } from './slider-testing-types.js';
import { setWarSliderData, assertWarSliderState } from './slider-testing-state.js';
import { interactWarSlider, readWarSliderState } from './slider-testing-interact.js';
import { dragWarSliderTo, pressWarSliderKey, clickWarSliderTrack } from './slider-testing-pointer.js';

export interface WarSliderTestUtils {
  readonly framework: WarSliderTestFramework;
  setData: typeof setWarSliderData;
  interact: typeof interactWarSlider;
  readState: typeof readWarSliderState;
  dragTo: typeof dragWarSliderTo;
  pressKey: typeof pressWarSliderKey;
  clickTrack: typeof clickWarSliderTrack;
  assertState: typeof assertWarSliderState;
  /** Resolves a `<war-slider>` host from a rendered framework wrapper container using accessible queries. */
  findSlider: (container: ParentNode) => WarSliderTestableElement;
}


/** Creates framework-scoped WarSlider testing helpers (for React, Angular, Vue, Blazor, or plain JS). */
export function createWarSliderTestUtils(
  framework: WarSliderTestFramework = 'vanilla',
): WarSliderTestUtils {
  return {
    framework,
    setData: setWarSliderData,
    interact: interactWarSlider,
    readState: readWarSliderState,
    dragTo: dragWarSliderTo,
    pressKey: pressWarSliderKey,
    clickTrack: clickWarSliderTrack,
    assertState: assertWarSliderState,
    findSlider(container: ParentNode): WarSliderTestableElement {
      const candidate =
        container.querySelector<WarSliderTestableElement>('war-slider') ??
        Array.from(container.querySelectorAll<HTMLElement>('*')).find((node) =>
          Boolean(node.shadowRoot?.querySelector('[role="slider"]')),
        );
      if (!candidate) {
        throw new Error(
          `Could not locate WarSlider element in ${framework} test container.`,
        );
      }
      return candidate as WarSliderTestableElement;
    },
  };
}


/** Default framework-agnostic WarSlider testing utility bundle. */
export const warSliderTestUtils: WarSliderTestUtils =
  createWarSliderTestUtils('vanilla');


/** Bundled testing helpers for `WarSlider`. */
export const WarSliderTesting = {
  dragTo: dragWarSliderTo,
  pressKey: pressWarSliderKey,
  clickTrack: clickWarSliderTrack,
  assertState: assertWarSliderState,
  setData: setWarSliderData,
  interact: interactWarSlider,
  readState: readWarSliderState,
  forFramework: createWarSliderTestUtils,
} as const;
