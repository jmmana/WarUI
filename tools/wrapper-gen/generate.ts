import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { analyzeFixture } from './fixture-manifest.ts';
import { readElements, type Manifest } from './model.ts';
import { angularOutput, reactOutput, vueOutput } from './output.ts';

const manifestPath = new URL(
  '../../packages/components/dist/custom-elements.json',
  import.meta.url,
);
const angularTarget = new URL(
  '../../packages/angular/src/generated/',
  import.meta.url,
);
const vueTarget = new URL('../../packages/vue/src/generated/', import.meta.url);
const target = new URL('../../packages/react/src/generated/', import.meta.url);
const publicManifest = JSON.parse(
  await readFile(manifestPath, 'utf8'),
) as Manifest;
const elements = [
  ...readElements(publicManifest),
  ...readElements(analyzeFixture()),
];

await Promise.all([
  mkdir(target, { recursive: true }),
  mkdir(angularTarget, { recursive: true }),
]);
await mkdir(vueTarget, { recursive: true });
for (const element of elements) {
  await writeFile(
    new URL(`${element.name}.ts`, vueTarget),
    await vueOutput(element),
  );
  await writeFile(
    new URL(`${element.name}.tsx`, target),
    await reactOutput(element),
  );
  await writeFile(
    new URL(`${element.name}.ts`, angularTarget),
    await angularOutput(element),
  );
}
