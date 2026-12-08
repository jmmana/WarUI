import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A02-F04',
  'Audio and mixed media',
  'Audio shows a cover and player; each type has its own controls.',
  {
    setup: ({ s, picture }) => {
      const rate = 8000;
      const samples = Uint8Array.from(
        { length: rate },
        (_, i) => 128 + 40 * Math.sin((i * 2 * Math.PI * 440) / rate),
      );
      const header = new DataView(new ArrayBuffer(44));
      const word = (at: number, text: string) =>
        [...text].forEach((c, i) => header.setUint8(at + i, c.charCodeAt(0)));
      word(0, 'RIFF');
      header.setUint32(4, 36 + rate, true);
      word(8, 'WAVE');
      word(12, 'fmt ');
      header.setUint32(16, 16, true);
      header.setUint16(20, 1, true);
      header.setUint16(22, 1, true);
      header.setUint32(24, rate, true);
      header.setUint32(28, rate, true);
      header.setUint16(32, 1, true);
      header.setUint16(34, 8, true);
      word(36, 'data');
      header.setUint32(40, rate, true);
      s.items = [
        {
          type: 'audio',
          src: URL.createObjectURL(
            new Blob([header.buffer, samples], { type: 'audio/wav' }),
          ),
          cover: picture('Tone 440 Hz', 280),
          alt: 'One second tone',
        },
        ...s.items,
      ];
    },
    code: "const rate = 8000;\nconst samples = Uint8Array.from({ length: rate }, (_, i) => 128 + 40 * Math.sin((i * 2 * Math.PI * 440) / rate));\nconst header = new DataView(new ArrayBuffer(44));\nconst word = (at: number, text: string) => [...text].forEach((c, i) => header.setUint8(at + i, c.charCodeAt(0)));\nword(0, 'RIFF'); header.setUint32(4, 36 + rate, true); word(8, 'WAVE'); word(12, 'fmt '); header.setUint32(16, 16, true); header.setUint16(20, 1, true); header.setUint16(22, 1, true); header.setUint32(24, rate, true); header.setUint32(28, rate, true); header.setUint16(32, 1, true); header.setUint16(34, 8, true); word(36, 'data'); header.setUint32(40, rate, true);\ns.items = [{ type: 'audio', src: URL.createObjectURL(new Blob([header.buffer, samples], { type: 'audio/wav' })), cover: picture('Tone 440 Hz', 280), alt: 'One second tone' }, ...s.items];",
  },
);
