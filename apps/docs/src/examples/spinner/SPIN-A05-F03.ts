import {
  action,
  attrs,
  card,
  check,
  eventLog,
  liveSpinner,
  num,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A05-F03',
    title: 'Debounced non-spamming live announcements',
    description:
      'Throttles `aria-live="polite"` milestone updates according to `announceIntervalMs` so rapid `0% -> 100%` loops never flood screen readers, then speaks `completionText` once at `100%`.',
    expectedBehavior:
      'Rapid numeric ticks coalesce into calm interval announcements and emit the completion text once upon reaching `100%`.',
    controls: [
      num('announceIntervalMs', 'Announce interval (ms)', 1000, 500, 5000),
      check('announce', 'Announce enabled', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = liveSpinner(doc, [
        ['determinate', true],
        ['show-value', true],
        ['completion-text', 'Export complete'],
        ...attrs(values, {
          announce: 'announce',
          announceIntervalMs: 'announce-interval-ms',
        }),
      ]);
      const log = eventLog(doc);
      let timer: ReturnType<typeof setInterval> | undefined;
      let lastUtterance = '';
      void el.updateComplete.then(() => {
        const region = el.shadowRoot?.querySelector('[part="announcer"]');
        if (!region || typeof MutationObserver !== 'function') return;
        const observer = new MutationObserver(() => {
          const text = region.textContent?.trim() ?? '';
          if (text && text !== lastUtterance) {
            lastUtterance = text;
            log.add(`SR: "${text}"`);
          }
        });
        observer.observe(region, {
          childList: true,
          characterData: true,
          subtree: true,
        });
      });
      const run = action(doc, 'Run Fast Progress Loop', () => {
        if (timer !== undefined) clearInterval(timer);
        lastUtterance = '';
        el.value = 0;
        let current = 0;
        timer = setInterval(() => {
          current += 5;
          el.value = current;
          if (current >= 100) {
            clearInterval(timer);
            timer = undefined;
          }
        }, 100);
      });
      target.append(card(doc, el, run, log.element));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['announce', true],
      ['announce-interval-ms', '2500'],
      ['completion-text', 'Export complete'],
    ]),
);
