import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A07-F07',
    title: 'Pointer-free alternatives',
    description:
      'Show the keyboard path of every pointer-only way to open a tip.',
    expectedBehavior:
      'Turn on pointer disabled. The tip still opens from the keyboard and every alternative is listed and announced.',
    controls: [check('noPointer', 'Pointer disabled', true)],
    render(target, { noPointer }) {
      const { button, tip, output } = demo(target);
      const list = output('');
      const trigger = button('Hold me');
      trigger.style.pointerEvents = noPointer === true ? 'none' : 'auto';
      const tooltip = tip(trigger, {
        content: 'Details without a long press.',
        trigger: 'hover focus longpress click',
        announce: true,
      });
      list.textContent = tooltip.keyboardAlternatives
        .map(
          (entry) => `${entry.pointer} -> ${entry.key}: ${entry.description}`,
        )
        .join(' | ');
    },
  },
  '<button type="button">Hold me</button>',
  [
    ['trigger', 'hover focus longpress click'],
    ['announce', true],
    ['content', 'Details without a long press.'],
  ],
);
