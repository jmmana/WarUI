import {
  onReducedMotionChange,
  prefersReducedMotion,
} from '@warlockcode/warui-core/motion';
import { motionExample, motionSources, tag } from '../../lib/motion-example.js';

export default motionExample({
  featureId: 'MOTION-F2',
  title: 'Reduced-motion signal',
  description:
    'One signal for the system setting: a React hook and two plain functions.',
  expectedBehavior:
    'The text follows the system setting live, without a reload. The switch previews the reduced answer.',
  controls: [],
  render(target, { reduce }) {
    const doc = target.ownerDocument;
    const output = tag(doc, 'output');
    const show = (reduced: boolean) => {
      output.textContent = reduced
        ? 'Reduced motion: on'
        : 'Reduced motion: off';
    };
    show(reduce === true || prefersReducedMotion());
    const stop = onReducedMotionChange((reduced) => {
      if (!output.isConnected) stop();
      else show(reduce === true || reduced);
    });
    target.append(output);
  },
  sources: motionSources(
    `import { useReducedMotion } from '@warlockcode/warui-react';

const reduced = useReducedMotion();`,
    `import { prefersReducedMotion, onReducedMotionChange } from '@warlockcode/warui-core/motion';

const stop = onReducedMotionChange((reduced) => update(reduced));`,
  ),
});
