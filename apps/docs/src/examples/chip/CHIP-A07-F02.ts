import {
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A07-F02',
    title: 'Translatable strings',
    description:
      'All built-in chip strings (remove button, external link, count tooltips, statuses) come from the locale catalog (en/es) and can be overridden globally or per chip via messages.',
    expectedBehavior:
      'Switch locale between English, Spanish and custom override to inspect the translated remove button accessible label.',
    controls: [
      choice('lang', 'Catalog', 'es', ['en', 'es', 'custom']),
    ],
    render(target, { lang }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'API'],
        ['variant', 'input'],
        ['locale', lang === 'es' ? 'es-ES' : 'en-US'],
      ]) as HTMLElement & { messages?: Record<string, string> };
      if (lang === 'custom') {
        el.messages = { remove: 'Retirer' };
      }
      const info = readout(doc, '');
      target.append(row(doc, el), info);
      void Promise.resolve().then(() => {
        const removeBtn = el.shadowRoot?.querySelector('[part="remove"]');
        info.textContent = `Remove aria-label: "${removeBtn?.getAttribute('aria-label') ?? ''}"`;
      });
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'API'],
      ['variant', 'input'],
      ['locale', 'es-ES'],
    ]),
);
