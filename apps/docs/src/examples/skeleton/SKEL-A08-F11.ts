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
    featureId: 'SKEL-A08-F11',
    title: 'Adoption into a secondary document',
    description:
      'Adopt the skeleton into another document and keep toggling loading.',
    expectedBehavior:
      'The adopted skeleton renders and updates within its new ownerDocument.',
    controls: [check('loading', 'Loading', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [['lines', '3']], profile(doc));
      el.loading = values.loading === true;
      const secondary = doc.implementation.createHTMLDocument('frame');
      const home = doc.createElement('div');
      home.append(el);
      const out = readout(doc);
      const show = () => {
        out.textContent = `ownerDocument: ${el.ownerDocument === secondary ? 'secondary' : 'main'}; aria-busy=${String(el.getAttribute('aria-busy'))}`;
      };
      show();
      target.append(
        stack(
          doc,
          home,
          out,
          action(doc, 'Adopt into Secondary Frame', () => {
            secondary.adoptNode(el);
            secondary.body.append(el);
            show();
          }),
          action(doc, 'Return to Main Document', () => {
            home.append(el);
            show();
          }),
          action(doc, 'Toggle Loading', () => {
            el.loading = !el.loading;
            show();
          }),
        ),
      );
    },
  },
  (frame) => skeletonSource(frame, '', [['loading', true]]),
);
