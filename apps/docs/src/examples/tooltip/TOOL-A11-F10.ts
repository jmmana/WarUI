import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A11-F10',
    title: 'Test hooks and stable selectors',
    description:
      'Parts carry stable data-testid values, getState() returns a complete snapshot and eventLog keeps the latest events. test-hooks can be turned off, and production builds drop them.',
    expectedBehavior:
      'Press an action. The snapshot and the event log update; with hooks off the identifiers and log disappear.',
    controls: [check('hooks', 'Test hooks', true)],
    render(target, { hooks }) {
      const { button, tip, output } = demo(target);
      const tooltip = tip(button('Save draft'), {
        content: 'Saves a copy.',
        testHooks: hooks === true,
        openDelay: 0,
      });
      tooltip.setAttribute('data-testid', 'draft-tip');
      const panel = output('');
      const show = () => {
        const { target: _target, ...snapshot } = tooltip.getState();
        panel.textContent = JSON.stringify({
          testid:
            tooltip.shadowRoot
              ?.querySelector('[part~=tooltip]')
              ?.getAttribute('data-testid') ?? null,
          snapshot,
          log: tooltip.eventLog.map((e) => e.type),
        });
      };
      for (const [label, action] of [
        ['Show', () => tooltip.show()],
        ['Hide', () => tooltip.hide()],
        ['Pause', () => tooltip.pause()],
        ['Resume', () => tooltip.resume()],
      ] as const)
        target.append(
          button(label, () => {
            action();
            setTimeout(show, 30);
          }),
        );
      show();
    },
  },
  '<button type="button">Save draft</button>',
  [
    ['data-testid', 'draft-tip'],
    ['test-hooks', true],
  ],
  "console.log(tip.getState(), tip.eventLog);\n// [data-testid='draft-tip-bubble'] targets the bubble",
);
