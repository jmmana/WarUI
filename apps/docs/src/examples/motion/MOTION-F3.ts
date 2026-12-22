import { animate } from '@warlockcode/warui-core/motion';
import { choice } from '../../lib/element-example.js';
import {
  forced,
  motionExample,
  motionSources,
  tag,
} from '../../lib/motion-example.js';

export default motionExample({
  featureId: 'MOTION-F3',
  title: 'animate()',
  description:
    'Tweens a value with the duration and easing tokens. It can be cancelled, paused and sped up.',
  expectedBehavior:
    'Play moves the dot; Cancel stops it where it is. With reduced motion the dot jumps to the end.',
  controls: [
    choice('duration', 'Duration', 'slow', ['fast', 'normal', 'slow']),
  ],
  render(target, values) {
    const doc = target.ownerDocument;
    const dot = tag(doc, 'span', {
      style:
        'display:block;width:1.5rem;height:1.5rem;border-radius:50%;background:var(--war-color-primary)',
    });
    const controller = { cancel: () => undefined as void };
    const play = tag(doc, 'button', { type: 'button' }, 'Play');
    const cancel = tag(doc, 'button', { type: 'button' }, 'Cancel');
    play.addEventListener('click', () => {
      controller.cancel();
      const reducedMotion = forced(values);
      const handle = animate({
        from: 0,
        to: 240,
        duration: values.duration as 'slow',
        ...(reducedMotion && { reducedMotion }),
        onUpdate: (x) => (dot.style.transform = `translateX(${x}px)`),
      });
      controller.cancel = () => handle.cancel();
    });
    cancel.addEventListener('click', () => controller.cancel());
    target.append(play, cancel, dot);
  },
  sources: motionSources(
    `import { animate } from '@warlockcode/warui-react';

useEffect(() => {
  const run = animate({ from: 0, to: 240, duration: 'slow', onUpdate: move });
  return () => run.cancel();
}, []);`,
    `import { animate } from '@warlockcode/warui-core/motion';

const run = animate({ from: 0, to: 240, duration: 'slow', onUpdate: move });
const completed = await run.finished; // false after run.cancel()`,
  ),
});
