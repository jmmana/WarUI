import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';
import {
  applyIconButtonModel,
  resolveIconButtonData,
  type WarIconButton,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A09-F08',
    title: 'Empty, loading and invalid data states',
    description:
      'Raw data resolves to ready, empty, loading or invalid; invalid values never throw.',
    expectedBehavior: 'Each state shows its content.',
    controls: [
      choice('state', 'State', 'ready', [
        'ready',
        'empty',
        'loading',
        'invalid',
      ]),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
      ]) as HTMLElement & WarIconButton;
      const log = readout(doc, '');
      const input: Record<string, unknown> = {
        ready: { label: 'Pin', icon: 'star' },
        empty: null,
        loading: { label: 'Pin' },
        invalid: Number.NaN,
      };
      const r = resolveIconButtonData(
        input[String(v.state)],
        v.state === 'loading',
      );
      if (r.model) applyIconButtonModel(btn, r.model);
      btn.disabled = r.state !== 'ready';
      log.textContent = `state=${r.state}`;
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
    ]),
);
