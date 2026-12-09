import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A08-F11',
    title: 'Scoped theming and inheritance',
    description:
      'Applies `data-theme` or `ThemeProvider` to any page region with nested overrides and `data-theme-owner` inheritance for portalled elements.',
    expectedBehavior:
      'The nested WarTextArea inherits from its nearest `data-theme` ancestor without global side effects.',
    controls: [
      choice('regionTheme', 'Region theme', 'dark', [
        'light',
        'dark',
        'high-contrast',
      ]),
    ],
    render(target, { regionTheme }) {
      const doc = target.ownerDocument;
      const region = doc.createElement('div');
      region.setAttribute('data-theme', String(regionTheme));
      region.style.padding = 'var(--war-space-sm)';
      region.style.border = '1px solid var(--war-color-border)';
      region.style.borderRadius = 'var(--war-radius-md)';

      const el = textArea(doc, 'Scoped region text', [
        ['label', 'Inherited scoped theme'],
      ]) as HTMLElement & { scopedTheme?: string };
      const status = readout(doc);
      region.append(el, status);
      queueMicrotask(() => {
        status.textContent = `Nearest data-theme: ${el.scopedTheme ?? 'none'}`;
      });
      target.append(stack(doc, region));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Scoped region text', [
      ['label', 'Inherited scoped theme'],
    ]),
);
