import type { WarSkeleton } from '@warlockcode/warui';
import {
  action,
  check,
  readout,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

let serial = 0;

export default skeletonExample(
  {
    featureId: 'SKEL-A08-F06',
    title: 'SSR markup and hydration',
    description:
      'Server markup is rendered first with the element not yet defined, then hydrated by registering it.',
    expectedBehavior:
      'Hydration keeps the same light DOM nodes, never duplicates placeholders and keeps aria-busy in sync with loading.',
    controls: [check('loading', 'Loading', true)],
    async render(target, values) {
      const { registerWarSkeleton } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const tag = `acme-ssr-${(serial += 1)}`;
      const holder = doc.createElement('div');
      const note = readout(doc, 'Server HTML not rendered yet.');
      const markup = () =>
        `<${tag}${values.loading === true ? ' loading' : ''}><p>Server-rendered article</p></${tag}>`;
      target.append(
        stack(
          doc,
          holder,
          note,
          action(doc, 'Render Server HTML (JS Off)', () => {
            holder.replaceChildren();
            const template = doc.createElement('template');
            template.innerHTML = markup();
            holder.append(template.content);
            note.textContent = `server nodes: ${holder.querySelectorAll('*').length}; upgraded: false`;
          }),
          action(doc, 'Hydrate Client JS', () => {
            const el = holder.firstElementChild as WarSkeleton | null;
            if (!el) return;
            const before = el.querySelectorAll('*').length;
            registerWarSkeleton(tag);
            void el.updateComplete.then(() => {
              note.textContent = `light nodes before/after: ${before}/${el.querySelectorAll('*').length}; aria-busy: ${el.getAttribute('aria-busy')}`;
            });
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
    ]),
);
