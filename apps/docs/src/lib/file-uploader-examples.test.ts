import { afterEach, describe, expect, it } from 'vitest';
import { demos } from './file-uploader-demos.js';

const modules = import.meta.glob<{
  default: {
    featureId: string;
    controls: readonly { name: string; default: unknown }[];
    render(target: HTMLElement, values: object): Promise<void>;
  };
}>('../examples/file-uploader/*.ts', { eager: true });

afterEach(() => {
  document.body.replaceChildren();
});

const NEW = /FILEU-(A01-F0[67]|A03-F10|A05|A07-F09|A10-F(?!0[235]|12)|A11)/;

describe('WarFileUploader examples', () => {
  const added = Object.values(modules)
    .map((m) => m.default)
    .filter((e) => NEW.test(e.featureId));

  it('each new feature has a demo that does something', () => {
    expect(added.length).toBeGreaterThanOrEqual(36);
    for (const e of added)
      expect(demos[e.featureId], e.featureId).toBeDefined();
  });

  it('each new example renders', async () => {
    for (const example of added) {
      const target = document.createElement('div');
      document.body.append(target);
      await example.render(
        target,
        Object.fromEntries(example.controls.map((c) => [c.name, c.default])),
      );
      expect(target.childElementCount, example.featureId).toBeGreaterThan(0);
      target.remove();
    }
  });
});

describe('FILEU-A10-F03 Angular integration', () => {
  it('has a demo with a reactive form, outputs and an Angular source', () => {
    const demo = demos['FILEU-A10-F03']!;
    expect(demo.setup).toBeTypeOf('function');
    expect(demo.actions?.map((a) => a.label)).toEqual([
      'Add through the Angular component',
      'Finish the uploads (updates the form)',
    ]);
    expect(demo.sources?.angular).toContain('[formControl]');
    expect(demo.sources?.angular).toContain('(filesAdd)');
  });
});
