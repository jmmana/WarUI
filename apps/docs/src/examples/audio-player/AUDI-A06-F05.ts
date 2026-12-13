import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A06-F05',
  "Embedded metadata extraction",
  "Reads title, artist and album from ID3 tags.",
  {
    props: {},
    run: async ({ s, u, stubFetch }) => {
      const frame = (id: string, text: string) => {
        const body = new TextEncoder().encode(`\u0000${text}`);
        const head = new Uint8Array(10);
        head.set(new TextEncoder().encode(id));
        head[7] = body.length;
        return [...head, ...body];
      };
      const frames = [...frame('TIT2', 'Song'), ...frame('TPE1', 'Band')];
      const tag = new Uint8Array([73, 68, 51, 3, 0, 0, 0, 0, 0, frames.length, ...frames]);
      const restore = stubFetch({ 'm.mp3': tag.buffer });
      s.extractMetadata = true;
      s.src = 'm.mp3';
      await u();
      await u();
      restore();
    },
    code: "const frame = (id: string, text: string) => {\n  const body = new TextEncoder().encode(`\\u0000${text}`);\n  const head = new Uint8Array(10);\n  head.set(new TextEncoder().encode(id));\n  head[7] = body.length;\n  return [...head, ...body];\n};\nconst frames = [...frame('TIT2', 'Song'), ...frame('TPE1', 'Band')];\nconst tag = new Uint8Array([73, 68, 51, 3, 0, 0, 0, 0, 0, frames.length, ...frames]);\nconst restore = stubFetch({ 'm.mp3': tag.buffer });\ns.extractMetadata = true;\ns.src = 'm.mp3';\nawait u();\nawait u();\nrestore();",
  },
);
