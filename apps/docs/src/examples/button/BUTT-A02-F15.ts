import type {
  WarButtonBreakpointMap,
  WarButtonNamedSize,
} from '@warlockcode/warui';
import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

const sizeOpts = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

export default buttonExample(
  {
    featureId: 'BUTT-A02-F15',
    title: 'Responsive size per breakpoint',
    description:
      'Pass a mobile-first breakpoint map { base, sm, md, lg, xl } to size; resolution happens via CSS media queries without hydration shift.',
    expectedBehavior:
      'Crossing breakpoint thresholds updates button size automatically via CSS; omitted breakpoints inherit from the nearest smaller key.',
    controls: [
      choice('base', 'base (<640px)', 'sm', [...sizeOpts]),
      choice('md', 'md (>=768px)', 'lg', [...sizeOpts]),
      choice('xl', 'xl (>=1280px)', 'xl', [...sizeOpts]),
    ],
    render(target, { base, md, xl }) {
      const doc = target.ownerDocument;
      const el = button(doc, 'Hero call to action', [
        ['start-icon', 'plus'],
      ]) as HTMLElement & {
        size: WarButtonBreakpointMap<WarButtonNamedSize>;
      };
      el.size = {
        base: String(base) as WarButtonNamedSize,
        md: String(md) as WarButtonNamedSize,
        xl: String(xl) as WarButtonNamedSize,
      };
      target.append(el);

      const badge = doc.createElement('div');
      badge.style.marginTop = 'var(--war-space-sm)';
      badge.style.fontSize = 'var(--war-font-size-xs)';
      badge.textContent = `Map: { base: '${String(base)}', md: '${String(md)}', xl: '${String(xl)}' }`;
      target.append(badge);
    },
  },
  (frame) =>
    buttonSource(frame, 'Get started', [
      ['size', '{"base":"sm","md":"lg","xl":"xl"}'],
    ]),
);
