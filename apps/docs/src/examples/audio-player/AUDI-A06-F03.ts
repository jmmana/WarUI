import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A06-F03',
  "CORS mode and authenticated audio",
  "Sets crossOrigin and fetches protected audio with your headers.",
  {
    props: { crossOrigin: 'use-credentials' },
    run: async ({ s, u }) => {
      const seen: unknown[] = [];
      s.authHeaders = { Authorization: 'Bearer token' };
      s.fetchAudio = (src, headers) => {
        seen.push(src, headers);
        return Promise.resolve(new Blob(['x']));
      };
      s.src = 'private.mp3';
      await u();
      await u();
    },
    code: "const seen: unknown[] = [];\ns.authHeaders = { Authorization: 'Bearer token' };\ns.fetchAudio = (src, headers) => {\n  seen.push(src, headers);\n  return Promise.resolve(new Blob(['x']));\n};\ns.src = 'private.mp3';\nawait u();\nawait u();",
  },
);
