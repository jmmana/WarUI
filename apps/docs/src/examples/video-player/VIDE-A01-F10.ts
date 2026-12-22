import type { Example } from '../../lib/examples.js';
import {
  renderVideoPlayer,
  videoPlayerSources,
} from '../../lib/video-player-example.js';

const example: Example = {
  featureId: 'VIDE-A01-F10',
  title: 'Muted autoplay',
  description:
    'Autoplay is muted when the browser requires it, and offers a button to get sound back. It does not start with reduced motion.',
  expectedBehavior:
    'The video starts on its own; if the browser refuses, the play button stays and war-autoplay-blocked fires.',
  element: 'war-video-player',
  status: 'stable',
  controls: [],
  sources: videoPlayerSources(' autoplay muted loop'),
  async render(target, values) {
    await renderVideoPlayer(
      target,
      { autoplay: true, muted: true, loop: true, preload: 'auto' },
      ['war-autoplay-blocked'],
    );
  },
};

export default example;
