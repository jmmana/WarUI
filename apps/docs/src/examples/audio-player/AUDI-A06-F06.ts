import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A06-F06',
  "Local file drop and preview",
  "Drop an audio file on the player to play it.",
  {
    props: { allowFileDrop: true },
    run: async ({ s, u, q }) => {
      const file = new File(['abc'], 'song.mp3', { type: 'audio/mpeg' });
      const drop = new Event('drop', { bubbles: true, cancelable: true });
      Object.defineProperty(drop, 'dataTransfer', { value: { files: [file] } });
      q('.root').dispatchEvent(drop);
      await u();
      await u();
      s.allowFileDrop = false;
      s.file = null;
      const other = new Event('drop', { bubbles: true, cancelable: true });
      Object.defineProperty(other, 'dataTransfer', { value: { files: [file] } });
      q('.root').dispatchEvent(other);
    },
    code: "const file = new File(['abc'], 'song.mp3', { type: 'audio/mpeg' });\nconst drop = new Event('drop', { bubbles: true, cancelable: true });\nObject.defineProperty(drop, 'dataTransfer', { value: { files: [file] } });\nq('.root').dispatchEvent(drop);\nawait u();\nawait u();\ns.allowFileDrop = false;\ns.file = null;\nconst other = new Event('drop', { bubbles: true, cancelable: true });\nObject.defineProperty(other, 'dataTransfer', { value: { files: [file] } });\nq('.root').dispatchEvent(other);",
  },
);
