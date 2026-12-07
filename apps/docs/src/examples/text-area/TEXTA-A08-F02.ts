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
    featureId: 'TEXTA-A08-F02',
    title: 'Light, dark and auto themes',
    description:
      'Ships complete light and dark themes that follow the system preference (`auto`) or explicit `theme` setting without flicker.',
    expectedBehavior:
      'Switching between light, dark, and auto immediately updates the surface, border, and text colors.',
    controls: [choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark'])],
    render(target, { theme }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Theme-aware note editor', [
        ['label', 'Theme switch'],
        ['theme', String(theme)],
      ]) as HTMLElement & { resolvedTheme?: string };
      const status = readout(doc);
      queueMicrotask(() => {
        status.textContent = `Theme: ${String(theme)} (resolved: ${el.resolvedTheme ?? ''})`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Theme-aware note editor', [
      ['label', 'Theme switch'],
      ['theme', 'dark'],
    ]),
);
