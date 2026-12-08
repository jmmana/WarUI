import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A08-F10',
    title: 'Custom templates and slots',
    description:
      'The header and empty slots join the existing content, icon and actions slots. Defaults remain when a slot is empty, and slot text joins the accessible description.',
    expectedBehavior:
      'Toggle the slots. The custom markup replaces the default and the tooltip opens and closes as before.',
    controls: [
      check('header', 'Custom header', true),
      check('empty', 'Empty-state slot, no content'),
    ],
    render(target, { header, empty }) {
      const { doc, button, tip } = demo(target);
      const tooltip = tip(button('Notifications'), {
        content: empty === true ? '' : 'You have 3 unread messages.',
        open: true,
      });
      if (header === true) {
        const heading = doc.createElement('strong');
        heading.slot = 'header';
        heading.textContent = 'Inbox';
        tooltip.append(heading);
      }
      if (empty === true) {
        const note = doc.createElement('em');
        note.slot = 'empty';
        note.textContent = 'Nothing new right now.';
        tooltip.append(note);
      }
    },
  },
  '<button type="button">Notifications</button>\n  <strong slot="header">Inbox</strong>',
  [['content', 'You have 3 unread messages.']],
);
