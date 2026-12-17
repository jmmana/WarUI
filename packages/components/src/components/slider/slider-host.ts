import type { WarSlider } from './war-slider.js';
import type { WarElement } from '../../base/war-element.js';
import type { SliderHostState } from './slider-host-state.js';
import type { SliderHostRuntime } from './slider-host-runtime.js';
import type { SliderHostGetters } from './slider-host-getters.js';
import type { SliderHostMethods } from './slider-host-methods.js';

/** Private members of WarSlider that the split files use. */
export interface SliderInternals
  extends SliderHostState,
    SliderHostRuntime,
    SliderHostGetters,
    SliderHostMethods {}

/** WarSlider as the split files see it: its public members plus SliderInternals. */
export type SliderHost = Pick<WarSlider, keyof WarSlider> & SliderInternals;

/** Gives the split files typed access to the slider's private members. */
export function getSliderHost(element: WarElement): SliderHost {
  return element as unknown as SliderHost;
}
