import { animateNumber } from '@warlockcode/warui-core/motion';
import { choice } from '../../lib/element-example.js';
import {
  forced,
  motionExample,
  motionSources,
  tag,
} from '../../lib/motion-example.js';

export default motionExample({
  featureId: 'MOTION-F4',
  title: 'Animated number',
  description:
    'Counts between two values with locale formatting and tabular figures.',
  expectedBehavior:
    'Count goes to a new total. A screen reader hears only the final value. With reduced motion it changes at once.',
  controls: [choice('locale', 'Locale', 'en', ['en', 'es'])],
  render(target, values) {
    const doc = target.ownerDocument;
    const shown = tag(doc, 'span', {
      'aria-hidden': 'true',
      style: 'font:600 2rem system-ui;font-variant-numeric:tabular-nums',
    });
    const spoken = tag(doc, 'span', {
      'aria-live': 'polite',
      style:
        'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)',
    });
    let total = 0;
    const count = () => {
      const from = total;
      total += 12480.5;
      const format = new Intl.NumberFormat(String(values.locale), {
        minimumFractionDigits: 1,
      });
      spoken.textContent = format.format(total);
      const reducedMotion = forced(values);
      animateNumber({
        from,
        to: total,
        duration: 900,
        easing: 'enter',
        locale: String(values.locale),
        ...(reducedMotion && { reducedMotion }),
        onUpdate: (text) => (shown.textContent = text),
      });
    };
    const button = tag(doc, 'button', { type: 'button' }, 'Count');
    button.addEventListener('click', count);
    target.append(button, shown, spoken);
    count();
  },
  sources: motionSources(
    `import { WarAnimatedNumber } from '@warlockcode/warui-react';

<WarAnimatedNumber value={total} from={0} locale="es" />`,
    `import { animateNumber } from '@warlockcode/warui-core/motion';

animateNumber({ from: 0, to: total, locale: 'es', onUpdate: (text) => (el.textContent = text) });`,
  ),
});
