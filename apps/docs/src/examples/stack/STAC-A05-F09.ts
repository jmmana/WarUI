import {
  action,
  apply,
  block,
  check,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F09',
    title: 'Polite count announcements',
    description:
      'With announce-count-changes the stack announces the item count politely when items are added or removed.',
    expectedBehavior:
      'The log shows the localized count after each change only when the option is on.',
    controls: [check('announce-count-changes', 'announce-count-changes', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(
        doc,
        [
          ['aria-role', 'list'],
          ['aria-label', 'Tasks'],
        ],
        3,
      );
      apply(el, values, ['announce-count-changes']);
      const out = readout(doc, 'Announcement: -');
      const log = () => {
        void el.updateComplete.then(() => {
          const live = el.shadowRoot?.querySelector('[aria-live]');
          out.textContent = `Announcement: ${live?.textContent?.trim() || '(silent)'}`;
        });
      };
      el.addEventListener('war-items-change', log);
      target.append(
        el,
        action(doc, 'Add Item', () =>
          el.append(block(doc, `Item ${el.getItemCount() + 1}`)),
        ),
        action(doc, 'Remove Item', () => el.lastElementChild?.remove()),
        out,
      );
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['announce-count-changes', true],
      ['aria-role', 'list'],
      ['aria-label', 'Tasks'],
    ]),
);
