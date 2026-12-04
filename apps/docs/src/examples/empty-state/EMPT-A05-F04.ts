import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A05-F04',
  'Screen-reader announcements',
  'Activate Create item to make two updates in a burst. One entry appears in the announcement log unless announcements are off.',
  choice('announce-level', 'Verbosity', 'brief', ['off', 'brief', 'detailed']),
  { type: 'first-use', 'announce-level': 'brief' },
  '',
  (element, value, result) => {
    element.setAttribute('announce-level', String(value));
    element.addEventListener('war-announce', ({ detail }) => {
      result.textContent = detail.message;
    });
    element.addEventListener('war-action', () => {
      result.textContent =
        value === 'off' ? 'Announcements muted' : 'Waiting for announcement…';
      element.title = 'Saving project';
      void element.updateComplete.then(() => {
        element.title = 'Project created';
        element.description = 'The project is ready for its first item.';
      });
    });
  },
);
