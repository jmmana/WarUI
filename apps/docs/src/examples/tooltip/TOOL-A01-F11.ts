import {
  check,
  demo,
  tooltipExample,
  tooltipSource,
} from '../../lib/tooltip-example.js';
import type { WarTooltipVisibilityDetail } from '@warlockcode/warui';

export default tooltipExample(
  {
    featureId: 'TOOL-A01-F11',
    title: 'Visibility hooks and cancellation',
    description:
      'Track the before and after events and optionally cancel showing.',
    expectedBehavior:
      'Toggle emits before-show then show, and before-hide then hide. Cancel showing emits the before event only.',
    controls: [check('cancel', 'Cancel showing')],
    render(target, { cancel }) {
      const { stage, button, tip, output } = demo(target);
      const log = output('No events');
      const entries: string[] = [];
      const tooltip = tip(button('Step 2'), {
        trigger: 'manual',
        content: 'Review the plan or return to edit it',
      });
      for (const name of [
        'war-before-show',
        'war-show',
        'war-before-hide',
        'war-hide',
      ])
        tooltip.addEventListener(name, (event) => {
          if (name === 'war-before-show' && cancel) event.preventDefault();
          const { cause } = (event as CustomEvent<WarTooltipVisibilityDetail>)
            .detail;
          entries.push(
            `${name} (${cause})${event.defaultPrevented ? ' cancelled' : ''}`,
          );
          log.textContent = entries.slice(-4).join(' → ');
        });
      stage.append(
        button('Toggle tooltip', () => {
          if (tooltip.open) tooltip.hide();
          else tooltip.show();
        }),
      );
    },
  },
  (frame) =>
    tooltipSource(frame, '<button>Step 2</button>', [
      ['trigger', 'manual'],
      ['content', 'Review the plan or return to edit it'],
    ]),
);
