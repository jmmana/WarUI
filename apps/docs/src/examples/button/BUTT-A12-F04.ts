import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';
import * as adapters from '../../../../../packages/components/src/components/button/button-adapters.js';
export default buttonExample(
  {
    featureId: 'BUTT-A12-F04',
    title: 'Vue adapter contract',
    description:
      'Vue component contract: typed activate emit, start/end/loading slots and attribute fallthrough.',
    expectedBehavior:
      'Clicking emits activate unless disabled or loading. The summary lists the Vue slots and fallthrough mode.',
    controls: [
      check('disabled', 'Disabled', false),
      check('loading', 'Loading', false),
      check('start', 'Start slot', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const output = doc.createElement('output');
      output.setAttribute('aria-live', 'polite');
      const d = adapters.warButtonAdapterDescriptors.vue;
      const el = button(doc, 'Save');
      if (values.disabled) el.setAttribute('disabled', '');
      if (values.loading) el.setAttribute('loading', '');
      const log = doc.createElement('ol');
      const state = {
        disabled: Boolean(values.disabled),
        loading: Boolean(values.loading),
      };
      el.addEventListener('click', () => {
        const emitted = adapters.warButtonGuardedActivate(state, 'click', () =>
          log.append(
            Object.assign(doc.createElement('li'), {
              textContent: `${d.activation} emitted`,
            }),
          ),
        );
        if (!emitted)
          output.textContent = `${d.activation} suppressed (disabled or loading)`;
      });
      const summary = doc.createElement('p');
      summary.textContent = `Usage: ${d.usage}; slots: ${d.slots.join(', ')}; attributes: ${d.attributePassThrough}; icon-only: ${adapters.warButtonIsIconOnly({ start: Boolean(values.start) })}.`;
      target.append(el, summary, log, output);
    },
  },
  (frame) => buttonSource(frame, 'Save'),
);
