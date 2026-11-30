import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { analyzeFixture } from './fixture-manifest.ts';
import { readElements, type Manifest } from './model.ts';
import { reactOutput } from './output.ts';

const manifestPath = new URL(
  '../../packages/components/dist/custom-elements.json',
  import.meta.url,
);
const target = new URL('../../packages/react/src/generated/', import.meta.url);
const publicManifest = JSON.parse(
  await readFile(manifestPath, 'utf8'),
) as Manifest;
const elements = [
  ...readElements(publicManifest),
  ...readElements(analyzeFixture()),
];

await mkdir(target, { recursive: true });
for (const element of elements) {
  await writeFile(
    new URL(`${element.name}.tsx`, target),
    await reactOutput(element),
  );
}
