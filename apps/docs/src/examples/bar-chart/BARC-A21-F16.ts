import { barChartExample, teams } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F16',
  title: 'Frame playback',
  description: 'Frame playback.',
  expectedBehavior: 'Load, then play, seek and loop the frames.',
  code: "  data: teams, race: { frameDurationMs: 900 }, playback: { speed: 1.5, loop: true, scrubber: true }, onEvent: 'war-frame-changed', buttons: [['Load frames', (c) => c.setFrames([0, 1, 2, 3].map((i) => teams.map((t, j) => ({ ...t, sales: t.sales + ((i * (j + 2) * 11) % 50) }))))], ['Play', (c) => c.play()], ['Stop', (c) => c.stopPlayback()]],",
  props: {
    data: teams,
    race: { frameDurationMs: 900 },
    playback: { speed: 1.5, loop: true, scrubber: true },
    onEvent: 'war-frame-changed',
    buttons: [
      [
        'Load frames',
        (c) =>
          c.setFrames(
            [0, 1, 2, 3].map((i) =>
              teams.map((t, j) => ({
                ...t,
                sales: t.sales + ((i * (j + 2) * 11) % 50),
              })),
            ),
          ),
      ],
      ['Play', (c) => c.play()],
      ['Stop', (c) => c.stopPlayback()],
    ],
  },
});
