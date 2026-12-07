import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownSharedObserver } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A09-F05',
    title: 'Many instances on one page',
    description: 'One shared observer serves every instance.',
    expectedBehavior: 'Observer count stays one.',
    controls: [
      { name: 'label', label: 'Label', type: 'text', default: 'Sale ends in' },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const el = countdown(doc, '', [
        ['duration', '10m'],
        ['label', String(v.label)],
        ['autostart', true],
      ]) as HTMLElement & { describe(): string };
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.textContent = String(
        (() => {
          let made = 0;
          const s = countdownSharedObserver((cb) => {
            made += 1;
            void cb;
            return {
              observe() {},
              unobserve() {},
            } as unknown as IntersectionObserver;
          });
          s.observe(el, () => {});
          s.observe(document.body, () => {});
          return 'observers: ' + made + ', watched: ' + s.count;
        })(),
      );
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
