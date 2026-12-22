import type { Example } from '../../lib/examples.js';
import {
  renderVideoPlayer,
  videoPlayerSources,
} from '../../lib/video-player-example.js';

const example: Example = {
  featureId: 'VIDE-A01-F13',
  title: 'Start and end time',
  description:
    'Only the part between start-time and end-time is shown on the seek bar and played; loop repeats it.',
  expectedBehavior:
    'Playback starts at the start time and stops, or repeats, at the end time.',
  element: 'war-video-player',
  status: 'stable',
  controls: [
    {
      name: 'start',
      label: 'Start',
      type: 'number',
      default: 2,
      min: 0,
      max: 11,
    },
    { name: 'end', label: 'End', type: 'number', default: 8, min: 1, max: 12 },
    { name: 'loop', label: 'Loop', type: 'checkbox', default: false },
  ],
  sources: videoPlayerSources(' start-time="2" end-time="8"'),
  async render(target, values) {
    await renderVideoPlayer(target, {
      startTime: Number(values.start),
      endTime: Number(values.end),
      loop: Boolean(values.loop),
      preload: 'metadata',
    });
  },
};

export default example;
