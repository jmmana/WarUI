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
    featureId: 'TEXTA-A08-F07',
    title: 'Brand theming kit',
    description:
      'Generates a full set of `--war-*` and `--war-text-area-*` tokens from brand color, radius, and font via `createTheme()`, checking contrast for every state.',
    expectedBehavior:
      'Picking a brand color and radius updates the component theme and reports contrast check results.',
    controls: [
      choice('brandColor', 'Brand color', '#1d4ed8', [
        '#1d4ed8',
        '#0f766e',
        '#991b1b',
        '#e2e8f0',
      ]),
      choice('radius', 'Radius', '0.5rem', ['0.25rem', '0.5rem', '1rem']),
    ],
    render(target, { brandColor, radius }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Branded composer', [
        ['label', 'Brand kit'],
      ]) as HTMLElement & {
        brand?: { color: string; radius?: string };
        getBrandTheme?: () => { ok: boolean; failing: string[] } | null;
      };
      el.brand = { color: String(brandColor), radius: String(radius) };
      const status = readout(doc);
      queueMicrotask(() => {
        const result = el.getBrandTheme?.();
        status.textContent = result
          ? `Contrast OK: ${String(result.ok)}${result.failing.length ? ` (failing: ${result.failing.join(', ')})` : ''}`
          : '';
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Branded composer', [
      ['label', 'Brand kit'],
      ['brand', '#1d4ed8'],
    ]),
);
