import {
  action,
  card,
  choice,
  num,
  panel,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

const ACCENT_TOKENS: Readonly<Record<string, string>> = {
  primary: 'var(--war-color-primary)',
  success: 'var(--war-color-success)',
  warning: 'var(--war-color-warning)',
  danger: 'var(--war-color-danger)',
  neutral: 'var(--war-color-on-surface)',
};

export default spinnerExample(
  {
    featureId: 'SPIN-A06-F01',
    title: 'Design token architecture',
    description:
      'Exposes semantic `--war-spinner-*` CSS custom properties for size, stroke width, speed, indicator color, track color, and label styling that inherit from global WarUI theme tokens.',
    expectedBehavior:
      'Adjusting any token updates dimensions, stroke thickness, rotation cadence, and color instantaneously with copyable CSS.',
    controls: [
      num('size', 'Size (px)', 48, 16, 96),
      num('strokeWidth', 'Stroke width', 4, 1, 8),
      num('speedMs', 'Cycle speed (ms)', 900, 400, 2500),
      choice('accent', 'Accent color', 'primary', [
        'primary',
        'success',
        'warning',
        'danger',
        'neutral',
      ]),
    ],
    render(target, { size, strokeWidth, speedMs, accent }) {
      const doc = target.ownerDocument;
      const color = ACCENT_TOKENS[String(accent)] ?? ACCENT_TOKENS.primary;
      const speed = `${(Number(speedMs) / 1000).toFixed(2)}s`;
      const el = spinner(doc, [
        ['label', 'Syncing tokens'],
        ['label-placement', 'bottom'],
      ]);
      el.style.setProperty('--war-spinner-size', `${Number(size)}px`);
      el.style.setProperty('--war-spinner-stroke-width', String(Number(strokeWidth)));
      el.style.setProperty('--war-spinner-speed', speed);
      el.style.setProperty('--war-spinner-color', color);

      const cssText = [
        'war-spinner {',
        `  --war-spinner-size: ${Number(size)}px;`,
        `  --war-spinner-stroke-width: ${Number(strokeWidth)};`,
        `  --war-spinner-speed: ${speed};`,
        `  --war-spinner-color: ${color};`,
        '}',
      ].join('\n');

      const pre = doc.createElement('pre');
      pre.style.margin = '0';
      pre.style.fontSize = 'var(--war-font-size-xs)';
      pre.textContent = cssText;

      const status = doc.createElement('span');
      status.style.fontSize = 'var(--war-font-size-xs)';

      const copyBtn = action(doc, 'Copy CSS', () => {
        void navigator.clipboard?.writeText(cssText).catch(() => undefined);
        status.textContent = 'Copied!';
      });

      target.append(panel(doc, card(doc, el), pre, copyBtn, status));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Syncing tokens'],
      ['label-placement', 'bottom'],
      ['style', '--war-spinner-size: 48px; --war-spinner-stroke-width: 4; --war-spinner-speed: 0.9s;'],
    ]),
);
