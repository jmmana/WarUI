import type { Example } from '../../lib/examples.js';
import {
  renderVideoPlayer,
  videoPlayerSources,
} from '../../lib/video-player-example.js';

const example: Example = {
  featureId: 'VIDE-A01-F17',
  title: 'Error and Retry',
  description:
    'A file that cannot be played shows a message with Retry and fires war-error with its kind.',
  expectedBehavior:
    'The message replaces the play button; Retry asks for the file again.',
  element: 'war-video-player',
  status: 'stable',
  controls: [],
  sources: videoPlayerSources(),
  async render(target, values) {
    await renderVideoPlayer(
      target,
      {
        sources: [{ src: 'data:video/webm;base64,AAAA', type: 'video/webm' }],
        preload: 'metadata',
      },
      ['war-error'],
    );
  },
};

export default example;
