import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A10-F07',
  'Server-side rendering and hydration',
  'The server markup is readable without scripts and the hydrated pad shows the same label and ink in every locale.',
  {
    setup: async ({ s, stage, log, button, el }) => {
      const { signaturePadStaticMarkup } = await import('@warlockcode/warui');
      const value = JSON.stringify([
        {
          color: '#111',
          width: 3,
          points: [
            [60, 130],
            [120, 40],
            [180, 140],
            [260, 70],
            [340, 120],
            [420, 90],
          ].map(([x, y], i) => [x, y, 0.5, i * 16]),
        },
      ]);
      for (const [locale, label] of [
        ['en', 'Signature'],
        ['es', 'Firma'],
        ['de', 'Unterschrift'],
      ] as const)
        button(`Locale ${locale}`, async () => {
          const host = el('div');
          host.innerHTML = signaturePadStaticMarkup({ value, label });
          const staticLabel = host
            .querySelector('[slot="static"]')!
            .getAttribute('aria-label');
          stage.append(host);
          const pad = host.firstElementChild as typeof s;
          await pad.updateComplete;
          log(
            `${locale}: server "${staticLabel}" client "${pad.label}" strokes ${pad.getStrokes().length} match ${staticLabel === pad.label}`,
          );
        });
      s.setStrokes(JSON.parse(value));
    },
    code: 'const html = signaturePadStaticMarkup({ value, label });\n// no browser API is used, so it runs in any server; the pad starts on the client',
  },
);
