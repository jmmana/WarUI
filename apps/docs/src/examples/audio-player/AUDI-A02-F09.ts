import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A02-F09',
  "Custom waveform colours",
  "Unplayed, played and hover colours come from CSS custom properties.",
  {
    props: { peaks: [0.5, 0.5] },
    run: async ({ s, F, u }) => {
      const css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles
        .flat(3)
        .map((x) => x.cssText ?? '')
        .join('');
      for (const token of ['--war-audio-wave-unplayed', '--war-audio-wave-played', '--war-audio-wave-hover'])
      F.tick(50);
      await u();
    },
    code: "\nconst css = (customElements.get('war-audio-player') as unknown as { styles: { cssText?: string }[] }).styles\n  .flat(3)\n  .map((x) => x.cssText ?? '')\n  .join('');\nfor (const token of ['--war-audio-wave-unplayed', '--war-audio-wave-played', '--war-audio-wave-hover'])\nF.tick(50);\nawait u();\n",
  },
);
