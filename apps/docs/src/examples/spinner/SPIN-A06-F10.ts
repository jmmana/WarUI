import {
  card,
  check,
  panel,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A06-F10',
    title: 'Shadow DOM adoptedStyleSheets encapsulation',
    description:
      'Encapsulates spinner geometry and animations inside Shadow DOM via shared Constructable Stylesheets (`adoptedStyleSheets`) with zero inline `<style>` tags.',
    expectedBehavior:
      'Aggressive global CSS resets on `svg` or `*` cannot break internal spinner layout or animation.',
    controls: [check('aggressiveCss', 'Aggressive host CSS', false)],
    render(target, { aggressiveCss }) {
      const doc = target.ownerDocument;
      const sandbox = doc.createElement('div');
      sandbox.className = 'host-reset-sandbox';
      if (aggressiveCss === true) {
        const style = doc.createElement('style');
        style.textContent = `
          .host-reset-sandbox * { animation: none !important; letter-spacing: 0.3em; }
          .host-reset-sandbox svg { display: block; width: 240px; opacity: 0.2; }
        `;
        sandbox.append(style);
      }
      const el = spinner(doc, [
        ['size', 'lg'],
        ['label', 'Encapsulated loader'],
        ['label-placement', 'bottom'],
      ]);
      const info = doc.createElement('div');
      info.style.fontSize = 'var(--war-font-size-xs)';
      void customElements.whenDefined('war-spinner').then(() => {
        const sheets = el.shadowRoot?.adoptedStyleSheets?.length ?? 0;
        const inlineStyles = el.shadowRoot?.querySelectorAll('style').length ?? 0;
        info.textContent = `adoptedStyleSheets: ${sheets} • inline <style> tags: ${inlineStyles}`;
      });
      sandbox.append(card(doc, el));
      target.append(panel(doc, sandbox, info));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['size', 'lg'],
      ['label', 'Encapsulated loader'],
      ['label-placement', 'bottom'],
    ]),
);
