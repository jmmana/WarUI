import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A07-F04',
    title: 'Screen-reader announcements',
    description:
      'Announce opening and content changes through one polite live region.',
    expectedBehavior:
      'Pick a verbosity and focus the button. A message is logged once even when the content changes quickly.',
    controls: [
      choice('verbosity', 'Verbosity', 'brief', ['off', 'brief', 'detailed']),
    ],
    render(target, { verbosity }) {
      const { button, stage, tip, output } = demo(target);
      const log = output('Announcements: none');
      const tooltip = tip(button('Sync'), {
        content: 'Synced 3 files.',
        title: 'Status',
        announce: verbosity !== 'off',
        announceLevel: verbosity === 'detailed' ? 'detailed' : 'brief',
      });
      void tooltip.updateComplete.then(() => {
        const region = tooltip.shadowRoot?.querySelector('[part=announcer]');
        if (region)
          new MutationObserver(() => {
            log.textContent = `Announced: ${region.textContent}`;
          }).observe(region, {
            childList: true,
            characterData: true,
            subtree: true,
          });
      });
      let count = 3;
      const change = button('Change content', () => {
        for (let i = 0; i < 3; i++)
          tooltip.content = `Synced ${++count} files.`;
      });
      stage.append(change);
    },
  },
  '<button type="button">Sync</button>',
  [
    ['announce', true],
    ['announce-level', 'detailed'],
    ['title', 'Status'],
    ['content', 'Synced 3 files.'],
  ],
);
