import type { Example } from '../../lib/examples.js';
import {
  VIDEO_SAMPLE,
  renderVideoPlayer,
  videoPlayerSources,
} from '../../lib/video-player-example.js';

const example: Example = {
  featureId: 'VIDE-A05-F11',
  title: 'Chapters on the seek bar',
  description:
    'Chapters come from the chapters property or from a WebVTT chapters track.',
  expectedBehavior:
    'The seek bar is split at each chapter, and the preview and screen reader text name it.',
  element: 'war-video-player',
  status: 'stable',
  controls: [],
  sources: videoPlayerSources(
    '',
    'player.sources = sources;\n  player.chapters = chapters;',
  ),
  async render(target, values) {
    await renderVideoPlayer(
      target,
      { chapters: VIDEO_SAMPLE.chapters, preload: 'metadata' },
      ['war-chapter-change'],
    );
  },
};

export default example;
