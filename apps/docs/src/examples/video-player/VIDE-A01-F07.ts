import type { Example } from '../../lib/examples.js';
import {
  renderVideoPlayer,
  videoPlayerSources,
} from '../../lib/video-player-example.js';

const example: Example = {
  featureId: 'VIDE-A01-F07',
  title: 'Preload strategies',
  description:
    'With preload set to none, nothing of the video or its tracks is requested before play.',
  expectedBehavior:
    'With none the length shows 0:00 until play; with metadata it is known at once.',
  element: 'war-video-player',
  status: 'stable',
  controls: [
    {
      name: 'preload',
      label: 'Preload',
      type: 'select',
      default: 'none',
      options: [
        { value: 'none', label: 'none' },
        { value: 'metadata', label: 'metadata' },
        { value: 'auto', label: 'auto' },
      ],
    },
  ],
  sources: videoPlayerSources(' preload="none"'),
  async render(target, values) {
    await renderVideoPlayer(target, {
      preload: values.preload as 'none' | 'metadata' | 'auto',
    });
  },
};

export default example;
