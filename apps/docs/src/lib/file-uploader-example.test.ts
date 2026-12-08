import { describe, expect, it } from 'vitest';
import { demos } from './file-uploader-demos.js';

const modules = import.meta.glob<{
  default: { featureId: string; sources: Record<string, string> };
}>('../examples/file-uploader/*.ts', { eager: true });

describe('WarFileUploader examples', () => {
  const ids = Object.entries(modules).map(([path, m]) => {
    expect(path.endsWith(`${m.default.featureId}.ts`)).toBe(true);
    return m.default.featureId;
  });
  it('every demo belongs to an example', () => {
    for (const id of Object.keys(demos)) expect(ids).toContain(id);
  });
  it('every non-baseline example has a demo with controls or actions', () => {
    for (const id of ids) {
      const demo = demos[id];
      if (!demo) continue;
      expect(
        (demo.controls?.length ?? 0) + (demo.actions?.length ?? 0),
      ).toBeGreaterThan(0);
    }
  });
  it('sources are provided for all frameworks', () => {
    for (const m of Object.values(modules))
      expect(Object.keys(m.default.sources)).toHaveLength(5);
  });
});
