import type { WarSkeleton } from '@warlockcode/warui';
import {
  action,
  check,
  choice,
  num,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A06-F04',
    title: 'Shadow parts for external styling',
    description:
      'Pick a preset of ::part() rules applied from outside the shadow root.',
    expectedBehavior:
      'The rules restyle the targeted parts while the layout geometry is preserved.',
    controls: [
      choice('preset', 'Preset', 'default', [
        'default',
        'pill',
        'framed',
        'tint',
      ]),
      choice('animation', 'Animation', 'wave', ['wave', 'pulse', 'none']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['loading', true],
        ['variant', 'card'],
        ['lines', '3'],
      ]);
      el.animation = values.animation as WarSkeleton['animation'];
      const rules: Record<string, string> = {
        default: '',
        pill: 'war-skeleton::part(line){border-radius:9999px}',
        framed:
          'war-skeleton::part(item){border:1px solid currentColor;padding:8px}',
        tint: 'war-skeleton::part(rect){opacity:0.6}',
      };
      const style = doc.createElement('style');
      style.textContent = rules[String(values.preset)] ?? '';
      target.append(
        stack(
          doc,
          style,
          el,
          readout(doc, rules[String(values.preset)] || '(no external rules)'),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'card'],
    ]),
);
