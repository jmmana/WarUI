import { barChartExample, teams } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F15',
  title: 'Period caption',
  description: 'Period caption.',
  expectedBehavior: 'Play: the year is shown large inside the plot.',
  code: "  data: teams, orientation: 'horizontal', race: { periodField: 'year', periodLabel: { position: 'bottom-right', formatter: (y) => `Year ${y}` } }, playback: { scrubber: true }, buttons: [['Load years', (c) => c.setFrames([2024, 2025, 2026].map((year, i) => teams.map((t, j) => ({ ...t, year, sales: t.sales + i * j * 12 }))))]],",
  props: {
    data: teams,
    orientation: 'horizontal',
    race: {
      periodField: 'year',
      periodLabel: { position: 'bottom-right', formatter: (y) => `Year ${y}` },
    },
    playback: { scrubber: true },
    buttons: [
      [
        'Load years',
        (c) =>
          c.setFrames(
            [2024, 2025, 2026].map((year, i) =>
              teams.map((t, j) => ({
                ...t,
                year,
                sales: t.sales + i * j * 12,
              })),
            ),
          ),
      ],
    ],
  },
});
