import type { Feature } from './datetime-feature.js';

const today = 1710460800000; // 2024-03-15

export type ToolRow = [title: string, behaviour: string, run: () => unknown];

const show = (value: unknown): string =>
  typeof value === 'string' ? value : JSON.stringify(value);

/** Builds Feature records whose button runs the real, tested tooling function and logs its result. */
export function toolDemos(rows: Record<string, ToolRow>): {
  demos: Record<string, Feature>;
  runs: Record<string, () => unknown>;
} {
  const demos: Record<string, Feature> = {};
  const runs: Record<string, () => unknown> = {};
  for (const [id, [title, behaviour, run]] of Object.entries(rows)) {
    runs[id] = run;
    demos[id] = {
      title,
      behaviour: `${behaviour} Press run to execute the real module.`,
      props: {
        selection: 'range',
        display: 'popup',
        viewDate: today,
        today,
      },
      setup: (h) => {
        h.button('run', () => {
          void Promise.resolve(run()).then((v) => h.log(show(v)));
        });
      },
    };
  }
  return { demos, runs };
}
