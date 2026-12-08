import { createUploaderTheme } from '@warlockcode/warui';
import type { Demo } from './file-uploader-example.js';
import { checkbox, number, sample, select } from './file-uploader-samples.js';

const three = (): File[] =>
  ['a.pdf', 'b.png', 'c.txt'].map((n, i) => sample(n, 1000 * (i + 1)));
const addThree: Demo['actions'] = [
  {
    label: 'Add 3 files',
    run: ({ el }) => {
      el.addFiles(three());
    },
  },
];
const colour = (name: string, def: string) => ({
  name,
  label: name,
  type: 'text' as const,
  default: def,
});

export const demosA08: Record<string, Demo> = {
  'FILEU-A08-F01': {
    controls: [
      colour('accent', '#0b5cff'),
      colour('radius', '12px'),
      colour('surface', '#f4f6ff'),
    ],
    setup: ({ el, v }) => {
      el.style.setProperty('--war-uploader-accent', String(v.accent));
      el.style.setProperty('--war-uploader-radius', String(v.radius));
      el.style.setProperty('--war-uploader-surface', String(v.surface));
      el.addFiles(three());
      el.updateItem(el.items[0]?.id ?? '', {
        status: 'uploading',
        progress: 60,
      });
    },
  },
  'FILEU-A08-F03': {
    controls: [select('theme', 'Theme', ['high-contrast', 'default'])],
    props: (v) => ({
      theme: v.theme === 'high-contrast' ? 'high-contrast' : '',
    }),
    actions: addThree,
  },
  'FILEU-A08-F04': {
    controls: [
      select('density', 'Density', ['comfortable', 'compact', 'spacious']),
      select('size', 'Size', ['md', 'sm', 'lg']),
    ],
    props: (v) => ({ density: v.density as 'compact', size: v.size as 'sm' }),
    actions: addThree,
  },
  'FILEU-A08-F05': {
    controls: [
      select('part', 'Part', ['dropzone', 'item', 'name', 'size']),
      colour('colour', '#c0392b'),
    ],
    setup: ({ el, v, target }) => {
      const style = target.ownerDocument.createElement('style');
      style.textContent = `war-file-uploader::part(${String(v.part)}) { outline: 2px solid ${String(v.colour)}; }`;
      target.append(style);
      el.addFiles(three());
    },
  },
  'FILEU-A08-F06': {
    controls: [
      select('state', 'State', ['idle', 'has-files', 'uploading', 'error']),
    ],
    setup: ({ el, v, target }) => {
      const style = target.ownerDocument.createElement('style');
      style.textContent = `war-file-uploader[data-state='${String(v.state)}'] { outline: 2px dashed currentColor; outline-offset: 4px; }`;
      target.append(style);
      el.addFiles(three());
      const [a, b] = el.items;
      if (v.state === 'uploading' && a)
        el.updateItem(a.id, { status: 'uploading', progress: 40 });
      if (v.state === 'error' && b)
        el.updateItem(b.id, { status: 'error', error: 'Failed' });
      if (v.state === 'idle') el.clear();
    },
    actions: [
      {
        label: 'Show data-state',
        run: ({ el, log }) => {
          log(`data-state=${el.dataset.state ?? ''}`);
        },
      },
    ],
  },
  'FILEU-A08-F07': {
    controls: [
      colour('brand', '#0b5cff'),
      number('radius', 'Radius px', 12, 0, 32),
    ],
    setup: ({ el, v, log }) => {
      const theme = createUploaderTheme({
        brand: String(v.brand),
        radius: Number(v.radius),
      });
      el.style.cssText = theme.css;
      log(
        `contrast on surface ${theme.contrast.onSurface.toFixed(2)}, text ${theme.contrast.text.toFixed(2)}, passes: ${String(theme.contrast.passes)}`,
      );
      el.addFiles(three());
    },
  },
  'FILEU-A08-F08': {
    controls: [
      select('style', 'Style', ['dashed', 'solid', 'filled']),
      checkbox('dragging', 'Show drag state', false),
    ],
    props: (v) => ({ dropzoneStyle: v.style as 'dashed' }),
    setup: ({ el, v }) => {
      if (v.dragging === true)
        el.shadowRoot
          ?.querySelector('.dropzone')
          ?.setAttribute('data-dragging', '');
    },
  },
  'FILEU-A08-F09': {
    controls: [select('style', 'Progress', ['bar', 'thin', 'segmented'])],
    props: (v) => ({ progressStyle: v.style as 'bar' }),
    setup: ({ el }) => {
      el.addFiles(three());
      el.items.forEach((item, i) => {
        el.updateItem(item.id, {
          status: i === 2 ? 'error' : 'uploading',
          progress: 30 + i * 30,
          error: i === 2 ? 'Failed' : '',
        });
      });
    },
  },
  'FILEU-A08-F10': {
    controls: [select('template', 'Template', ['default', 'card', 'minimal'])],
    setup: ({ el, v }) => {
      if (v.template === 'card')
        el.itemTemplate = (i) =>
          html`<strong>${i.name}</strong
            ><small>${String(i.size ?? 0)} bytes</small>`;
      if (v.template === 'minimal') el.itemTemplate = (i) => i.name;
      el.addFiles(three());
    },
  },
  'FILEU-A08-F11': {
    controls: [colour('outer', '#0b5cff'), colour('inner', '#c0392b')],
    setup: ({ el, v, target }) => {
      const region = target.ownerDocument.createElement('div');
      region.dataset.theme = 'inner';
      region.style.setProperty('--war-uploader-accent', String(v.inner));
      region.style.setProperty('--war-uploader-border-color', String(v.inner));
      target.style.setProperty('--war-uploader-accent', String(v.outer));
      region.append(el);
      target.prepend(region);
      el.addFiles(three());
      el.updateItem(el.items[0]?.id ?? '', {
        status: 'uploading',
        progress: 50,
      });
    },
  },
  'FILEU-A08-F12': {
    actions: [
      {
        label: 'exportTokens()',
        run: ({ el, log }) => {
          for (const [k, val] of Object.entries(el.exportTokens()))
            log(`${k}: ${val || '(inherited default)'}`);
        },
      },
    ],
  },
};
