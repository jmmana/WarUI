import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  region,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A06-F06',
    title: 'State attributes for styling',
    description:
      'The badge reflects hovered, focused, selected, disabled, loading and empty as :state() and as data-state on the host, so styles react without scripts. The same states are exposed semantically: aria-busy for loading and spoken text for selected and disabled. Hover or focus the badge as well.',
    expectedBehavior: 'The chosen state applies its styles and appears in data-state at once.',
    controls: [
      choice('state', 'State', 'selected', ['none', 'selected', 'disabled', 'loading', 'empty']),
    ],
    api: [
      { kind: 'state', name: 'hovered | focused | selected | disabled | loading | empty', description: 'Custom states, mirrored in data-state.' },
    ],
    render(target, { state }) {
      const doc = target.ownerDocument;
      const chosen = String(state);
      const item = badge(doc, chosen === 'empty' ? '' : 'Review', [
        ['variant', 'primary'],
        ['label', chosen === 'empty' ? 'Empty badge' : ''],
        ['tabindex', '0'],
      ]);
      if (['selected', 'disabled', 'loading'].includes(chosen))
        item.setAttribute(chosen, '');
      if (!item.getAttribute('label')) item.removeAttribute('label');
      const css = doc.createElement('style');
      css.textContent =
        'war-badge[data-state~="hovered"]::part(base) { text-decoration: underline; }';
      const readout = doc.createElement('output');
      readout.textContent = 'data-state: loading…';
      target.append(css, region(doc, undefined, item, readout));
      void customElements.whenDefined('war-badge').then(() => {
        const show = (): void => {
          readout.textContent = `data-state: ${item.getAttribute('data-state') ?? '(none)'}`;
        };
        item.addEventListener('pointerenter', show);
        item.addEventListener('pointerleave', show);
        item.addEventListener('focusin', show);
        item.addEventListener('focusout', show);
        requestAnimationFrame(show);
      });
    },
  },
  (frame) =>
    `${badgeSource(frame, 'Review', [['selected', true]])}\n/* war-badge:state(selected)::part(base) { … } or war-badge[data-state~="selected"] */`,
);
