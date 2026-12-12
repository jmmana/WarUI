import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A01-F05',
  "Playback rate selector with pitch preservation",
  "Speeds from 0.5x to 3x that keep the pitch unless turned off.",
  {
    props: { showSpeed: true },
    run: async ({ s, u, q }) => {
      const select = q('.speed') as HTMLSelectElement;
      select.value = '1.5';
      select.dispatchEvent(new Event('change'));
      await u();
      s.preservesPitch = false;
      await u();
      s.setPlaybackRate(10);
    },
    code: "\nconst select = q('.speed') as HTMLSelectElement;\nselect.value = '1.5';\nselect.dispatchEvent(new Event('change'));\nawait u();\ns.preservesPitch = false;\nawait u();\ns.setPlaybackRate(10);\n",
  },
);
