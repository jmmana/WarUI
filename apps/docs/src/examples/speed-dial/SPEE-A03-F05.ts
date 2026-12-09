import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A03-F05',
  'Smart edge-aware direction suggestion / avoidance helper',
  'resolveSafeDirection suggests a direction with enough room.',
  {
    setup: async ({ log, button }) => {
      const { resolveSafeDirection } = await import('@warlockcode/warui');
      const bounds = {
        top: 0,
        left: 0,
        bottom: 600,
        right: 800,
        width: 800,
        height: 600,
      };
      for (const [name, top, left] of [
        ['near the top', 4, 400],
        ['near the bottom', 560, 400],
        ['in the corner', 4, 4],
      ] as const)
        button(name, () =>
          log(
            `${name}: ${resolveSafeDirection('up', { top, left, bottom: top + 56, right: left + 56, width: 56, height: 56 }, bounds)}`,
          ),
        );
    },
    code: "const { resolveSafeDirection } = await import('@warlockcode/warui');\nconst bounds = { top: 0, left: 0, bottom: 600, right: 800, width: 800, height: 600 };\nfor (const [name, top, left] of [['near the top', 4, 400], ['near the bottom', 560, 400], ['in the corner', 4, 4]] as const)\n  button(name, () => log(`${name}: ${resolveSafeDirection('up', { top, left, bottom: top + 56, right: left + 56, width: 56, height: 56 }, bounds)}`));",
  },
);
