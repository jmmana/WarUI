import type { Example } from '../../lib/examples.js';
import {
  renderVideoPlayer,
  videoPlayerSources,
} from '../../lib/video-player-example.js';

const example: Example = {
  featureId: 'VIDE-A01-F03',
  title: 'Several sources',
  description:
    'The browser takes the first source it can play, in the order of the list.',
  expectedBehavior:
    'WebM plays where it is supported and MP4 elsewhere; the chosen file is printed.',
  element: 'war-video-player',
  status: 'stable',
  controls: [],
  sources: videoPlayerSources(),
  async render(target, values) {
    const player = await renderVideoPlayer(target, { preload: 'metadata' });
    const output = target.querySelector('p')!;
    player.addEventListener('war-loadedmetadata', () => {
      output.textContent = `Playing ${player.currentSrc.split('/').pop()}`;
    });
  },
};

export default example;
