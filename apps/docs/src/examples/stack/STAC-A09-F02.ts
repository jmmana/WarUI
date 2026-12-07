import {
  action,
  apply,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A09-F02',
    title: 'Shared stylesheet across instances',
    description:
      'Every stack reuses the same parsed styles; the counter compares the instances with the style sources.',
    expectedBehavior:
      'Forty stacks mount and the readout reports the number of instances and the mount time.',
    controls: [choice('theme', 'theme', 'light', ['light', 'dark'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const grid = doc.createElement('div');
      grid.style.cssText =
        'display:grid;grid-template-columns:repeat(8,1fr);gap:4px';
      const out = readout(doc, 'Stacks: 0');
      target.append(
        action(doc, 'Render 40 Stacks', () => {
          const t = performance.now();
          const list = Array.from({ length: 40 }, () => {
            const s = stack(doc, [], 1, ['S']);
            apply(s, values, ['theme']);
            return s;
          });
          grid.replaceChildren(...list);
          const sheets = new Set(
            list.flatMap((s) =>
              Array.from(s.shadowRoot?.adoptedStyleSheets ?? []),
            ),
          );
          const tags = list.reduce(
            (n, s) => n + (s.shadowRoot?.querySelectorAll('style').length ?? 0),
            0,
          );
          out.textContent = `Stacks: ${list.length}; shared CSSStyleSheet: ${sheets.size}; <style> tags: ${tags}; mount ${(performance.now() - t).toFixed(1)} ms`;
        }),
        grid,
        out,
      );
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
