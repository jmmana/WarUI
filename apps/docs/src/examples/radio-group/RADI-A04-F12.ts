import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A04-F12', {
  title: 'Option media: video and audio previews',
  text: 'Playing a preview never selects, and choosing stops it.',
  setup({ element }) {
    // A short tone built in the page, so the demo needs no media files.
    const tone = (hertz: number) => {
      const rate = 8000;
      const samples = Array.from({ length: rate }, (_, i) =>
        Math.round(128 + 60 * Math.sin((2 * Math.PI * hertz * i) / rate)),
      );
      const word = (n: number, size: number) =>
        Array.from({ length: size }, (_, i) => (n >> (8 * i)) & 255);
      const chars = (text: string) => [...text].map((c) => c.charCodeAt(0));
      const bytes = [
        ...chars('RIFF'),
        ...word(36 + rate, 4),
        ...chars('WAVEfmt '),
        ...word(16, 4),
        ...word(1, 2),
        ...word(1, 2),
        ...word(rate, 4),
        ...word(rate, 4),
        ...word(1, 2),
        ...word(8, 2),
        ...chars('data'),
        ...word(rate, 4),
        ...samples,
      ];
      return `data:audio/wav;base64,${btoa(String.fromCharCode(...bytes))}`;
    };
    element.options = [
      {
        value: 'low',
        label: 'Low tone',
        media: { type: 'audio', src: tone(330) },
      },
      {
        value: 'high',
        label: 'High tone',
        media: { type: 'audio', src: tone(660) },
      },
    ];
  },
});
