import type { Example } from '../../lib/examples.js';
import {
  renderVideoPlayer,
  videoPlayerSources,
} from '../../lib/video-player-example.js';

const example: Example = {
  featureId: 'VIDE-A14-F01',
  title: 'Keyboard shortcuts',
  description:
    'Shortcuts work only while the focus is in the player: space or K, arrows, J and L, 0 to 9, M, C, F, I, < and >.',
  expectedBehavior:
    'Focus the video and use the keys; the rest of the page is not affected.',
  element: 'war-video-player',
  status: 'stable',
  controls: [
    {
      name: 'disabled',
      label: 'Disable shortcuts',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: videoPlayerSources(),
  async render(target, values) {
    await renderVideoPlayer(target, {
      disableShortcuts: Boolean(values.disabled),
      preload: 'metadata',
    });
  },
};

export default example;
