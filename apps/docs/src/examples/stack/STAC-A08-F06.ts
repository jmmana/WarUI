import {
  action,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A08-F06',
    title: 'Server rendering and hydration',
    description:
      'The server HTML is the plain element with attributes; hydration upgrades it in place without moving layout.',
    expectedBehavior:
      'The stack keeps the same size before and after the upgrade (shift 0.00).',
    controls: [choice('gap', 'gap', 'md', ['sm', 'md', 'lg'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const holder = doc.createElement('div');
      const out = readout(doc, 'Not rendered yet');
      target.append(
        holder,
        action(doc, 'Render Server HTML', () => {
          holder.innerHTML = `<div data-ssr><div>One</div><div>Two</div></div>`;
          out.textContent = 'Server HTML rendered (no upgrade yet)';
        }),
        action(doc, 'Hydrate Client JS', () => {
          const server = holder.querySelector<HTMLElement>('[data-ssr]');
          if (!server) {
            out.textContent = 'Render the server HTML first';
            return;
          }
          const before = server.getBoundingClientRect().height;
          const el = stack(doc, [['gap', String(values['gap'])]], 0);
          el.append(...Array.from(server.children));
          server.replaceWith(el);
          out.textContent = `Hydrated: height ${before.toFixed(0)}px -> ${el.getBoundingClientRect().height.toFixed(0)}px`;
        }),
        out,
      );
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
