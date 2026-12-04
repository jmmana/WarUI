import {
  check,
  choice,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A04-F08',
    title: 'Print and high-DPI stability',
    description:
      'Shapes keep exact dimensions on high-DPI displays and print their colors in print preview.',
    expectedBehavior:
      'Renders cleanly with accurate dimensions and zero errors.',
    controls: [
      check('print', 'Print preview'),
      choice('variant', 'variant', 'circle', [
        'text',
        'rect',
        'circle',
        'card',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [
        ['loading', true],
        ['variant', String(values.variant)],
        ['width', '33px'],
        ['height', '33px'],
      ]);
      if (values.variant !== 'circle' && values.variant !== 'rect') {
        el.removeAttribute('width');
        el.removeAttribute('height');
      }
      const box = doc.createElement('div');
      box.style.cssText =
        values.print === true
          ? 'background:var(--war-color-surface);padding:var(--war-space-md);border:var(--war-border-width) solid var(--war-color-border-subtle)'
          : 'padding:var(--war-space-md)';
      box.append(el);
      const note = readout(doc, '…');
      target.append(stack(doc, box, note));
      requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        note.textContent = `DPR ${globalThis.devicePixelRatio ?? 1} · ${rect.width} × ${rect.height} px`;
      });
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'circle'],
      ['width', '33px'],
      ['height', '33px'],
    ]),
);
