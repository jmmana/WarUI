import type { Example } from './examples.js';

const loaders = import.meta.glob<{ default: Example }>('../examples/*/*.ts');

/** Loads the one example a page shows, so a page ships only its own code. */
export async function loadExample(
  component: string,
  featureId: string,
): Promise<Example | undefined> {
  const entry = Object.entries(loaders).find(
    ([path]) =>
      path.split('/').at(-2) === component && path.endsWith(`/${featureId}.ts`),
  );
  return entry ? (await entry[1]()).default : undefined;
}
