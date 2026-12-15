import { afterEach, describe, expect, test } from 'vitest';
import '../components/text-box/war-text-box.js';

interface FsLike {
  readdirSync(path: string): string[];
  readFileSync(path: string, encoding: 'utf8'): string;
  statSync(path: string): { isDirectory(): boolean };
}

// The package has no Node type definitions, so the module is loaded dynamically.
const fsSpecifier = 'node:fs';
const fs = (await import(/* @vite-ignore */ fsSpecifier)) as FsLike;
const cwd = (
  globalThis as unknown as { process: { cwd(): string } }
).process.cwd();
// Tests run from the repository root or from the package folder.
const components = [
  `${cwd}/packages/components/src/components/`,
  `${cwd}/src/components/`,
].find((path) => {
  try {
    return fs.statSync(path).isDirectory();
  } catch {
    return false;
  }
})!;

/** Whether a message module (`text-box`, `war-switch`, `bottomSheet`, `tooltip-guide`) belongs to a component folder. */
function owns(folder: string, module: string): boolean {
  const kebab = module.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  return [module, kebab, module.replace(/^war-/, '')].some(
    (name) => name === folder || name.startsWith(`${folder}-`),
  );
}

async function optionalText(lang: string): Promise<string | undefined> {
  const element = document.createElement('war-text-box') as HTMLElement & {
    updateComplete: Promise<boolean>;
  };
  element.setAttribute('lang', lang);
  element.setAttribute('label', 'Name');
  element.setAttribute('show-optional', '');
  document.body.append(element);
  await element.updateComplete;
  return element.shadowRoot?.querySelector('.optional')?.textContent?.trim();
}

afterEach(() => document.body.replaceChildren());

describe('each component ships only its own texts', () => {
  test('component sources import only their own message modules', () => {
    let checked = 0;
    for (const folder of fs.readdirSync(components)) {
      if (!fs.statSync(`${components}${folder}`).isDirectory()) continue;
      for (const file of fs.readdirSync(`${components}${folder}`)) {
        if (!file.endsWith('.ts') || file.endsWith('.test.ts')) continue;
        const source = fs.readFileSync(
          `${components}${folder}/${file}`,
          'utf8',
        );
        for (const [, module = ''] of source.matchAll(
          /'@warlockcode\/warui-core\/i18n\/messages\/([\w-]+)'/g,
        )) {
          checked++;
          expect(owns(folder, module), `${folder}/${file}: ${module}`).toBe(
            true,
          );
        }
      }
    }
    expect(checked).toBeGreaterThan(60);
  });

  test('Spanish needs its locale module and then shows on the first render', async () => {
    expect(await optionalText('es')).toBe('(optional)');
    await import('../components/text-box/locales/es.js');
    expect(await optionalText('es')).toBe('(opcional)');
    expect(await optionalText('en')).toBe('(optional)');
  });
});
