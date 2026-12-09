import {
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A04-F10',
    title: 'Rapid clicks stay ordered',
    description:
      'Every valid click or key press toggles once and emits war-change in order, so fast input never leaves a half state.',
    expectedBehavior:
      'Press the burst button: the log shows nine alternating changes.',
    controls: [
      {
        name: 'clicks',
        label: 'Clicks',
        type: 'number',
        default: 9,
        min: 1,
        max: 30,
      },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      log.textContent = 'Ready';
      const t = toggleButton(doc, 'Bold', []);
      const seen: string[] = [];
      t.addEventListener('war-change', (e) => {
        seen.push(
          String((e as CustomEvent<{ pressed: boolean }>).detail.pressed),
        );
        log.textContent = seen.join(' > ');
      });
      const burst = doc.createElement('button');
      burst.textContent = 'Burst';
      burst.addEventListener('click', () => {
        seen.length = 0;
        const inner = t.shadowRoot?.querySelector('button');
        for (let i = 0; i < Number(v.clicks); i++) inner?.click();
      });
      target.append(t, burst, log);
    },
  },
  (frame) => toggleButtonSource(frame, 'Bold', []),
);
