import {
  action,
  apply,
  check,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F09',
    title: 'Polite live-region announcement helper for item count changes',
    description:
      'When announceCountChanges="true", a polite aria-live="polite" status region announces localized item count changes as items are added or removed.',
    expectedBehavior:
      'Emits polite count updates when enabled and stays silent by default.',
    controls: [check('announce-count-changes', 'Announce count changes', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['aria-role', 'list'],
          ['aria-label', 'Active filters'],
          ['gap', 'xs'],
        ],
        3,
        ['In stock', 'Free shipping', 'Top rated'],
      );
      apply(element, values, ['announce-count-changes']);
      const log = readout(doc);
      const syncLog = () => {
        const status = element.shadowRoot?.querySelector('[part=status]');
        log.textContent = status
          ? `Live region (aria-live="${status.getAttribute('aria-live')}"): "${status.textContent?.trim()}"`
          : 'Live region: silent (disabled)';
      };
      const buttons = stack(doc, [['axis', 'row'], ['gap', 'xs']], 0);
      buttons.append(
        action(doc, 'Add Item', () => {
          const item = doc.createElement('div');
          item.textContent = `Filter ${element.getItemCount() + 1}`;
          element.append(item);
          void element.updateComplete.then(syncLog);
        }),
        action(doc, 'Remove Item', () => {
          element.lastElementChild?.remove();
          void element.updateComplete.then(syncLog);
        }),
      );
      target.append(
        box(doc, 'inline-size:24rem;padding:0.5rem', element, buttons, log),
      );
      void element.updateComplete.then(syncLog);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['aria-role', 'list'],
      ['aria-label', 'Active filters'],
      ['announce-count-changes', true],
    ]),
);
