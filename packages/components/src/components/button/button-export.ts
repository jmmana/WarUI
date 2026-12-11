export interface WarButtonExportConfig {
  label: string;
  variant: 'solid' | 'outline' | 'ghost' | 'text' | 'link';
  loading: boolean;
  disabled: boolean;
}
/** Portable Web Components CSF; no account or network is used to generate it. */
export function warButtonExportStory(config: WarButtonExportConfig, name = 'Configured', play = true): string {
  const identifier = name.replace(/[^a-zA-Z0-9_$]/g, '_').replace(/^[^a-zA-Z_$]/, '_') || 'Configured';
  return `import { html } from 'lit';
import '@warlockcode/warui';
export default {
  title: ${JSON.stringify(`WarButton/${name}`)},
  parameters: { a11y: { disable: false } },
  argTypes: {
    label: { control: 'text' },
    variant: { control: 'select', options: ['solid', 'outline', 'ghost', 'text', 'link'] },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' }
  },
  render: (args) => html\`<war-button variant=\${args.variant} ?loading=\${args.loading} ?disabled=\${args.disabled}>\${args.label}</war-button>\`
};
export const ${identifier} = {
  args: ${JSON.stringify(config, null, 2)}${play ? `,
  play: async ({ canvasElement }) => {
    const button = canvasElement.querySelector('war-button');
    await button.updateComplete;
    if (button.textContent !== ${JSON.stringify(config.label)}) throw new Error('Label mismatch');
    ${config.loading || config.disabled ? `let activated = false;
    button.addEventListener('war-activate', () => { activated = true; }, { once: true });
    button.shadowRoot.querySelector('button').click();
    if (activated) throw new Error('Blocked button activated');` : `if (!button.shadowRoot.querySelector('button')) throw new Error('Missing native button');`}
  }` : ''}
};
`;
}

/** Builds a local Vite reproduction with an exact package version and optional recipe files. */
export function warButtonExportProject(config: WarButtonExportConfig, version: string, recipes: Readonly<Record<string, string>> = {}): Record<string, string> {
  if (!/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(version)) throw new Error('Select an exact package version.');
  for (const path of Object.keys(recipes)) if (!/^src\/recipes\/[\w/-]+\.(?:js|ts|json)$/.test(path) || path.includes('..')) throw new Error('Recipe files must be inside src/recipes.');
  return {
    'package.json': JSON.stringify({ name: 'war-button-reproduction', private: true, type: 'module', scripts: { dev: 'vite', build: 'vite build' }, dependencies: { '@warlockcode/warui': version }, devDependencies: { vite: '8.4.0' } }, null, 2),
    'index.html': '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>WarButton reproduction</title></head><body><main id="app"></main><script type="module" src="/src/main.js"></script></body></html>',
    'vite.config.js': 'export default {};\n',
    'src/main.js': `import '@warlockcode/warui';\nimport { example } from './Example.js';\ndocument.querySelector('#app').append(example());\n`,
    'src/Example.js': `const config = ${JSON.stringify(config)};\nexport function example() {\n  const button = document.createElement('war-button');\n  button.textContent = config.label;\n  button.setAttribute('variant', config.variant);\n  button.toggleAttribute('loading', config.loading);\n  button.toggleAttribute('disabled', config.disabled);\n  return button;\n}\n`,
    ...recipes,
  };
}

/** ZIP STORE format with UTF-8 paths and CRC32, generated entirely in the browser. */
export function warButtonProjectZip(files: Readonly<Record<string, string>>): Uint8Array {
  const encoder = new TextEncoder();
  const entries = Object.entries(files).map(([path, content]) => {
    if (path.startsWith('/') || path.includes('..') || path.includes('\\')) throw new Error('Unsafe archive path.');
    return { name: encoder.encode(path), data: encoder.encode(content) };
  });
  const total = entries.reduce((size, entry) => size + 76 + entry.name.length * 2 + entry.data.length, 22);
  const bytes = new Uint8Array(total);
  const view = new DataView(bytes.buffer);
  let offset = 0;
  const central: { offset: number; crc: number; name: Uint8Array; data: Uint8Array }[] = [];
  const u16 = (at: number, n: number) => view.setUint16(at, n, true);
  const u32 = (at: number, n: number) => view.setUint32(at, n, true);
  for (const entry of entries) {
    let crc = 0xffffffff;
    for (const byte of entry.data) { crc ^= byte; for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0); }
    crc = (crc ^ 0xffffffff) >>> 0;
    central.push({ ...entry, offset, crc });
    u32(offset, 0x04034b50); u16(offset + 4, 20); u16(offset + 6, 0x800);
    u32(offset + 14, crc); u32(offset + 18, entry.data.length); u32(offset + 22, entry.data.length); u16(offset + 26, entry.name.length);
    bytes.set(entry.name, offset + 30); bytes.set(entry.data, offset + 30 + entry.name.length);
    offset += 30 + entry.name.length + entry.data.length;
  }
  const start = offset;
  for (const entry of central) {
    u32(offset, 0x02014b50); u16(offset + 4, 20); u16(offset + 6, 20); u16(offset + 8, 0x800);
    u32(offset + 16, entry.crc); u32(offset + 20, entry.data.length); u32(offset + 24, entry.data.length); u16(offset + 28, entry.name.length); u32(offset + 42, entry.offset);
    bytes.set(entry.name, offset + 46); offset += 46 + entry.name.length;
  }
  u32(offset, 0x06054b50); u16(offset + 8, entries.length); u16(offset + 10, entries.length); u32(offset + 12, offset - start); u32(offset + 16, start);
  return bytes;
}
