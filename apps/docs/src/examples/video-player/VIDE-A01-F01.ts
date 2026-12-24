import type { Example } from '../../lib/examples.js';
import {
  renderVideoPlayer,
  videoPlayerSources,
} from '../../lib/video-player-example.js';

const example: Example = {
  featureId: 'VIDE-A01-F01',
  title: 'Basic playback with a poster',
  description:
    'A video with its own controls, a poster and events. Methods and events follow HTMLMediaElement.',
  expectedBehavior:
    'Play starts the video; the controls hide after a moment and come back on pointer, touch or keyboard.',
  element: 'war-video-player',
  status: 'stable',
  controls: [
    {
      name: 'hideControls',
      label: 'Hide controls',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: videoPlayerSources(),
  async render(target, values) {
    await renderVideoPlayer(
      target,
      { hideControls: Boolean(values.hideControls) },
      ['war-play', 'war-pause', 'war-ended'],
    );
  },
};

export default example;
