import {
  chip,
  chipExample,
  chipSource,
  logOf,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A04-F12',
    title: 'Analytics-free hooks',
    description:
      'Chips emit plain, content-free war-interaction events (component, action, variant) so the host app can measure usage locally without leaking labels or user data. Disabled chips emit nothing.',
    expectedBehavior:
      'Click, pin, or remove the chip to see privacy-preserving war-interaction payloads with zero user text.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const active = chip(doc, '', [
        ['label', 'Sensitive query'],
        ['variant', 'filter'],
        ['pinnable', true],
      ]);
      const disabled = chip(doc, '', [
        ['label', 'Disabled'],
        ['variant', 'filter'],
        ['disabled', true],
      ]);
      const log = logOf(doc, 6);
      const box = row(doc, active, disabled);
      box.addEventListener('war-interaction', (event) => {
        log.add(JSON.stringify((event as CustomEvent).detail));
      });
      target.append(box, log.element);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Sensitive query'],
      ['variant', 'filter'],
      ['pinnable', true],
    ]),
);
