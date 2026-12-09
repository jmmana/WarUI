import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A06-F06',
    title: 'State attributes for styling',
    description:
      'Reflects hovered, focused, selected, disabled, loading, empty, success and error on both CustomStateSet (:state()) and data-state, paired with semantic ARIA attributes.',
    expectedBehavior:
      'Toggle state options or hover/focus the button: data-state updates immediately and matching styles apply.',
    controls: [
      toggle('selected', 'Selected', true),
      toggle('loading', 'Loading', false),
      toggle('disabled', 'Disabled', false),
      choice('empty', 'Disable when empty', 'no', ['no', 'yes']),
    ],
    api: [
      {
        kind: 'attribute',
        name: 'data-state',
        type: 'string',
        description:
          'Space-separated active states (idle, success, error, hovered, focused, selected, disabled, loading, empty).',
      },
      {
        kind: 'property',
        name: 'selected',
        type: 'boolean',
        description: 'Marks the button as selected (:state(selected) and aria-pressed).',
      },
    ],
    render(target, state) {
      const el = copyButton(target, 'Copy key', [
        ['value', state.empty === 'yes' ? '' : 'WARUI-KEY-01'],
      ]);
      el.selected = Boolean(state.selected);
      el.loading = Boolean(state.loading);
      el.disabled = Boolean(state.disabled);
      if (state.empty === 'yes') el.disableWhenEmpty = true;
      const readout = target.ownerDocument.createElement('pre');
      const sync = () => {
        readout.textContent = `data-state="${el.getAttribute('data-state') ?? ''}"`;
      };
      el.addEventListener('pointerenter', sync);
      el.addEventListener('pointerleave', sync);
      el.addEventListener('focusin', sync);
      el.addEventListener('focusout', sync);
      el.addEventListener('war-copy-state-change', sync);
      target.append(readout);
      setTimeout(sync, 0);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy key', [
      ['value', 'WARUI-KEY-01'],
      ['selected', true],
    ]),
);
