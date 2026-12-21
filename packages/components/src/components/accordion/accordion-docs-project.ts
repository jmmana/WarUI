import type { WarAccordion } from './war-accordion.js';
import { type WarAccordionFramework, type WarAccordionConfig, generateAccordionSource } from './accordion-docs-quickstart.js';
import { type WarAccordionThemeValues, exportAccordionTokens } from './accordion-docs-theming.js';

export interface WarAccordionInteraction { type: 'value-change'; value: unknown; at: number }

/** Opt-in local hook: it only calls the function you pass; nothing leaves the page. */
export function handleAccordionInstrumentation(
  accordion: WarAccordion,
  onInteraction: (interaction: WarAccordionInteraction) => void,
): () => void {
  return accordion.on('value-change', (event) => onInteraction({ type: 'value-change', value: event.detail.value, at: Date.now() }));
}


export interface WarAccordionProjectOptions {
  framework: WarAccordionFramework;
  version: string;
  config?: Partial<WarAccordionConfig>;
  theme?: WarAccordionThemeValues;
  includeTest?: boolean;
}

export type WarAccordionProjectFiles = Record<string, string>;


/** Offline example project: source, a manifest pinned to one version, optional theme and behaviour test. */
export function createExampleProject(options: WarAccordionProjectOptions): WarAccordionProjectFiles {
  const { framework, version, config = {}, theme, includeTest } = options;
  const dependency = { '@warlockcode/warui': version, ...(framework === 'react' ? { '@warlockcode/warui-react': version } : framework === 'vue' ? { '@warlockcode/warui-vue': version } : framework === 'angular' ? { '@warlockcode/warui-angular': version } : {}) };
  const files: WarAccordionProjectFiles = {
    'package.json': JSON.stringify({ name: `war-accordion-${framework}-example`, private: true, type: 'module', dependencies: dependency }, null, 2),
    [framework === 'html' ? 'index.html' : `example.${framework === 'angular' ? 'html' : 'txt'}`]: generateAccordionSource(framework, config),
    'README.md': `# WarAccordion ${framework} example\n\nPinned to @warlockcode/warui ${version}. No network access or telemetry is used.\n`,
  };
  if (theme && Object.keys(theme).length) files['theme.css'] = exportAccordionTokens(theme, { format: 'css' });
  if (includeTest)
    files['accordion.test.ts'] = `import { expect, it } from 'vitest';\nimport '@warlockcode/warui';\n\nit('opens an item', async () => {\n  const el = document.createElement('war-accordion-list');\n  el.items = [{ value: 'a', header: 'A', content: 'x' }];\n  document.body.append(el);\n  await el.updateComplete;\n  el.open('a');\n  expect(el.getExpanded()).toEqual(['a']);\n});\n`;
  return files;
}


const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

/** Runs get crc32. */
export const getCrc32 = (bytes: Uint8Array): number => {
  let c = 0xffffffff;
  for (const b of bytes) c = crcTable[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};


/** Store-only zip archive built in the browser; entries are sorted for a reproducible output. */
export function createZip(files: WarAccordionProjectFiles): Uint8Array {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const u16 = (v: number) => [v & 255, (v >>> 8) & 255];
  const u32 = (v: number) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
  for (const name of Object.keys(files).sort()) {
    const nameBytes = enc.encode(name);
    const data = enc.encode(files[name]);
    const crc = getCrc32(data);
    const head = [0x50, 0x4b, 3, 4, ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameBytes.length), ...u16(0)];
    chunks.push(new Uint8Array(head), nameBytes, data);
    central.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameBytes.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), nameBytes);
    offset += head.length + nameBytes.length + data.length;
  }
  const centralSize = central.reduce((n, c) => n + c.length, 0);
  const count = Object.keys(files).length;
  const end = new Uint8Array([0x50, 0x4b, 5, 6, ...u16(0), ...u16(0), ...u16(count), ...u16(count), ...u32(centralSize), ...u32(offset), ...u16(0)]);
  const parts = [...chunks, ...central, end];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
export { handleAccordionInstrumentation as attachAccordionInstrumentation };
export { createExampleProject as buildExampleProject };
export { getCrc32 as crc32 };
