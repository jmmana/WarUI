import {
  actionButton,
  avatar,
  avatarExample,
  avatarSource,
  choice,
  log,
  panel,
} from '../../lib/avatar-example.js';

const STATUSES = ['online', 'away', 'busy', 'offline'];

export default avatarExample(
  {
    featureId: 'AVAT-A05-F04',
    title: 'Screen-reader announcements',
    description:
      'Changes to the name, image, initials, status or selection are announced through one polite live region. Changes within 150 ms are grouped into one message; announce-level sets the verbosity.',
    expectedBehavior:
      'Each change adds a message to the log; pressing "Burst" makes three changes that arrive as a single message.',
    controls: [
      choice('level', 'Verbosity', 'brief', ['off', 'brief', 'verbose']),
    ],
    render(target, { level }) {
      const doc = target.ownerDocument;
      const element = avatar(doc, '', [
        ['name', 'Ana Lopez'],
        ['status', 'online'],
        ['announce-level', String(level)],
        ['selectable', true],
      ]);
      const messages = log(doc);
      const region = () => doc.querySelector('[data-war-live-region="polite"]');
      let last = '';
      const observer = new MutationObserver(() => {
        const text = region()?.textContent ?? '';
        if (text && text !== last) messages.add(text);
        last = text;
      });
      const watch = () => {
        const node = region();
        if (node)
          observer.observe(node, {
            childList: true,
            characterData: true,
            subtree: true,
          });
        else setTimeout(watch, 50);
      };
      watch();
      let index = 0;
      const next = () => {
        index = (index + 1) % STATUSES.length;
        return STATUSES[index] as string;
      };
      const change = actionButton(doc, 'Change status', () => {
        element.setAttribute('status', next());
      });
      const burst = actionButton(doc, 'Burst (3 changes)', () => {
        element.setAttribute('status', next());
        element.setAttribute('name', 'Ana L.');
        element.toggleAttribute('selected');
      });
      target.append(panel(doc, element, change, burst, messages.element));
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ana Lopez'],
      ['status', 'online'],
      ['announce-level', 'brief'],
    ]),
);
