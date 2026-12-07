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
import { createIconButtonClock, type WarIconButton } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A09-F11',
    title: 'Deterministic output and fake time',
    description:
      'A controllable clock makes timer based output identical on every machine.',
    expectedBehavior: 'The same input gives the same output.',
    controls: [number('time', 'Advance (ms)', 100, 0, 1000)],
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
      const clock = createIconButtonClock(0);
      const fired: number[] = [];
      for (const at of [50, 150, 300])
        clock.setTimeout(() => fired.push(at), at);
      clock.advance(Number(v.time));
      log.textContent = `now=${clock.now()} fired=[${fired.join(', ')}]`;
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
