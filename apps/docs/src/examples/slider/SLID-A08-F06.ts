import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A08-F06',
    title: 'State attributes for styling',
    description:
      'Reflects hovered, focused, selected, disabled, loading, and empty states on the host via :state() and data-state attributes while keeping semantic ARIA in sync.',
    expectedBehavior:
      'Toggling a state updates data-state and applies matching CSS styles immediately.',
    controls: [
      choice('state', 'State', 'selected', [
        'none',
        'selected',
        'disabled',
        'loading',
        'empty',
      ]),
    ],
    render(target, { state }) {
      const doc = target.ownerDocument;
      const chosen = String(state);
      const css = doc.createElement('style');
      css.textContent =
        'war-slider.state-demo[data-state~="selected"]::part(label) { text-decoration: underline; }';

      const el = slider(doc, '', [
        ['label', 'Input threshold'],
        ['min', '0'],
        ['max', '100'],
        ['show-value', true],
      ]) as WarSlider;
      el.classList.add('state-demo');
      if (chosen === 'empty') {
        el.neutralStart = true;
      } else {
        el.value = 45;
      }
      if (chosen === 'selected') el.selected = true;
      if (chosen === 'disabled') el.disabled = true;
      if (chosen === 'loading') el.loading = true;

      const out = readout(doc);
      const refresh = () => {
        out.textContent = `data-state="${el.getAttribute('data-state') ?? '(none)'}"`;
      };
      el.addEventListener('pointerenter', refresh);
      el.addEventListener('pointerleave', refresh);
      el.addEventListener('focusin', refresh);
      el.addEventListener('focusout', refresh);
      void el.updateComplete.then(refresh);

      target.append(css, stack(doc, el, out));
    },
  },
  (frame) =>
    `${sliderSource(frame, '', [
      ['label', 'Input threshold'],
      ['min', '0'],
      ['max', '100'],
      ['value', '45'],
      ['selected', true],
    ])}\n/* war-slider[data-state~="selected"]::part(thumb) { ... } */`,
);
