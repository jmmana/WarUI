import type { Example } from '../../lib/examples.js';
import {
  VIDEO_SAMPLE,
  renderVideoPlayer,
  videoPlayerSources,
} from '../../lib/video-player-example.js';

const example: Example = {
  featureId: 'VIDE-A07-F02',
  title: 'Captions in several languages',
  description: 'WebVTT tracks with a captions button and a language menu.',
  expectedBehavior:
    'The chosen language shows above the controls; C turns captions off and on.',
  element: 'war-video-player',
  status: 'stable',
  controls: [
    {
      name: 'language',
      label: 'Language',
      type: 'select',
      default: 'en',
      options: [
        { value: '', label: 'Off' },
        { value: 'en', label: 'English' },
        { value: 'es', label: 'Español' },
      ],
    },
  ],
  sources: videoPlayerSources(
    ' caption-language="en"',
    'player.sources = sources;\n  player.tracks = tracks;',
  ),
  async render(target, values) {
    await renderVideoPlayer(
      target,
      {
        tracks: VIDEO_SAMPLE.tracks,
        captionLanguage: String(values.language),
        preload: 'metadata',
      },
      ['war-caption-change'],
    );
  },
};

export default example;
