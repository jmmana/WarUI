import { readFileSync } from 'node:fs';
import { create, ts } from '@custom-elements-manifest/analyzer';
import { type Manifest } from './model.ts';

const path = 'fixtures/war-fixture.ts';

/** Analyzes the test-only fixture independently of the public manifest. */
export function analyzeFixture(source?: string): Manifest {
  const content =
    source ??
    readFileSync(
      new URL(`../../packages/components/${path}`, import.meta.url),
      'utf8',
    );
  return create({
    modules: [ts.createSourceFile(path, content, ts.ScriptTarget.ESNext, true)],
  });
}
