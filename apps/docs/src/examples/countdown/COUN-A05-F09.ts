import {
  check,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

type Described = HTMLElement & {
  describe(): string;
  describeChanges(): string;
  announceNow(): string;
};

export default countdownExample(
  {
    featureId: 'COUN-A05-F09',
    title: 'High contrast and forced colours',
    description:
      'Warning and danger add a text marker (! or !!) and, in forced-colours mode, a border and underline, so urgency never relies on colour.',
    expectedBehavior: 'Watch the marker appear as time runs low.',
    controls: [check('danger', 'Show danger stage', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      const btn = (text: string, run: () => void): HTMLButtonElement => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.addEventListener('click', run);
        return b;
      };
      void btn;
      const el = countdown(doc, '', [
        ['duration', '20s'],
        ['warning-at', '15s'],
        ['danger-at', v.danger ? '8s' : '0s'],
        ['autostart', true],
      ]) as Described;
      target.append(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '20s'],
      ['warning-at', '15s'],
      ['danger-at', '8s'],
    ]),
);
