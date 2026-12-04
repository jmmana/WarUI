import {
  action,
  choice,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A09-F02',
    title: 'Shared constructable stylesheets',
    description:
      'Forty skeleton cards adopt one parsed stylesheet and no inline style tags.',
    expectedBehavior:
      'All 40 instances share a single CSSStyleSheet and switch themes synchronously.',
    controls: [choice('theme', 'theme', 'light', ['light', 'dark'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const region = doc.createElement('div');
      region.setAttribute('data-theme', String(values.theme));
      region.style.cssText =
        'display:grid;grid-template-columns:repeat(4,1fr);gap:var(--war-space-sm);padding:var(--war-space-sm);background:var(--war-color-surface)';
      const note = readout(doc, '');
      const render = async () => {
        const started = performance.now();
        const cards = Array.from({ length: 40 }, () => {
          const card = skeleton(doc, [['variant', 'card'], ['lines', '2']]);
          card.loading = true;
          return card;
        });
        region.replaceChildren(...cards);
        await Promise.all(cards.map((card) => card.updateComplete));
        const sheets = new Set(
          cards.flatMap((card) => [...(card.shadowRoot?.adoptedStyleSheets ?? [])]),
        );
        const inline = cards.filter((card) =>
          card.shadowRoot?.querySelector('style'),
        ).length;
        note.textContent = `${sheets.size} shared CSSStyleSheet · ${inline} inline <style> tags · Total Mount Time: ${Math.round(performance.now() - started)} ms`;
      };
      void render();
      target.append(
        stack(
          doc,
          action(doc, 'Render 40 Skeletons', () => void render()),
          note,
          region,
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'card'],
      ['lines', '2'],
      ['loading', true],
    ]),
);
