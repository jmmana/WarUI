import { describe, expect, it } from 'vitest';

const modules = import.meta.glob<{
  default: {
    featureId: string;
    render(t: HTMLElement): void;
    sources: { html: string };
  };
  default: { featureId: string; render(t: HTMLElement): void };
}>('../examples/dock/*.ts', { eager: true });

describe('WarDockManager model examples', () => {
  for (const [path, mod] of Object.entries(modules)) {
    if (/A01-F0[1-4]\.ts$/.test(path)) continue;
    const example = mod.default;
    // Examples of the real element have their own test.
    if (example.sources.html.includes('war-dock-manager')) continue;
    it(`${example.featureId} renders a result without errors`, async () => {
      expect(path).toContain(example.featureId);
      const target = document.createElement('div');
      example.render(target);
      await new Promise((resolve) => setTimeout(resolve, 60));
      const alert = target.querySelector('[role="alert"]');
      expect(alert === null || (alert as HTMLElement).hidden).toBe(true);
      expect(
        target.querySelector('pre')?.textContent?.length ?? 0,
      ).toBeGreaterThan(0);
    });
  }
});
