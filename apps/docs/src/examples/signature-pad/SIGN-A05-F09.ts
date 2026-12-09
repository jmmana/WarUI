import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A05-F09',
  'Server rendering and hydration',
  'The server sends a readable picture of the saved signature; the element removes it when it upgrades and draws the same ink.',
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
      const markup = signaturePadStaticMarkup({
        value,
        label: 'Saved signature',
      });
      const server = el('div');
      server.setAttribute('aria-label', 'Server output, no scripts');
      server.setAttribute('role', 'group');
      server.innerHTML = markup
        .replace(/^<war-signature-pad[^>]*>/, '')
        .replace(/<\/war-signature-pad>$/, '');
      stage.append(server);
      log('server output: a static picture, readable without scripts');
      button('Hydrate', async () => {
        const host = el('div');
        host.innerHTML = markup;
        stage.append(host);
        const pad = host.firstElementChild as typeof s;
        await pad.updateComplete;
        log(
          `static removed: ${pad.querySelector('[slot="static"]') === null}, strokes restored: ${pad.getStrokes().length}`,
        );
      });
      button('Reload', () => {
        s.setStrokes([]);
        log(
          'the saved value comes back from the server markup on the next load',
        );
      });
    },
    code: "const { signaturePadStaticMarkup } = await import('@warlockcode/warui');\nconst html = signaturePadStaticMarkup({ value: savedStrokesJson, label: 'Saved signature' });\n// send html from the server; the browser upgrades <war-signature-pad> and removes the slot=\"static\" picture",
  },
);
