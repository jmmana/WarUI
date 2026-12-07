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
    featureId: 'COUN-A05-F03',
    title: 'Focus management',
    description:
      'The focus ring is always visible and focus-fallback names where focus goes if the timer is removed while focused.',
    expectedBehavior: 'Focus the timer and press Remove.',
    controls: [check('fallback', 'Use fallback', true)],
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
        ['duration', '2m'],
        ['keys', true],
        ['label', 'Timer'],
        ...(v.fallback
          ? ([['focus-fallback', '#countdown-fallback']] as const)
          : []),
      ]) as Described;
      const fallback = doc.createElement('button');
      fallback.id = 'countdown-fallback';
      fallback.textContent = 'Fallback';
      target.append(
        el,
        btn('Remove timer', () => {
          el.focus();
          el.remove();
        }),
        fallback,
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '2m'],
      ['keys', true],
      ['focus-fallback', '#fallback'],
    ]),
);
