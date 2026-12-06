import { bindWarSliderStore, type WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  choice,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A10-F04',
    title: 'Vue integration',
    description:
      'Provides a Vue 3 wrapper with v-model props, typed emits, named slots, and loop-free two-way synchronization with reactive stores.',
    expectedBehavior:
      'Store state and WarSlider remain in sync without feedback loops.',
    controls: [
      choice('model', 'Model mode', 'v-model', ['v-model', 'pinia-store']),
    ],
    render(target, { model }) {
      const doc = target.ownerDocument;
      let state = { level: 45, updates: 0 };
      const listeners = new Set<(s: typeof state) => void>();
      const store = {
        getState: () => state,
        subscribe: (fn: (s: typeof state) => void) => {
          listeners.add(fn);
          return () => listeners.delete(fn);
        },
        setState: (
          partial:
            | Partial<typeof state>
            | ((prev: typeof state) => Partial<typeof state>),
        ) => {
          const patch = typeof partial === 'function' ? partial(state) : partial;
          state = { ...state, ...patch, updates: state.updates + 1 };
          for (const fn of listeners) fn(state);
        },
      };

      const el = slider(doc, '', [
        ['label', 'Vue store level'],
        ['min', '0'],
        ['max', '100'],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(doc);
      const refresh = () => {
        out.textContent = `Vue (${model}): store.level=${store.getState().level} · syncUpdates=${store.getState().updates}`;
      };
      const unbind = bindWarSliderStore(
        el,
        store,
        (s) => s.level,
        (val) => ({ level: Number(val) }),
      );
      store.subscribe(refresh);
      refresh();

      const externalBtn = actionButton(doc, 'Mutate store → 80', () => {
        store.setState({ level: 80 });
      });
      void el.updateComplete.then(refresh);
      // Clean up store listener if container is cleared.
      el.addEventListener('disconnected', unbind);

      target.append(stack(doc, el, row(doc, externalBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Vue store level'],
      ['min', '0'],
      ['max', '100'],
      ['value', '45'],
      ['show-value', true],
    ]),
);
