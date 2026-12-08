import type { WarFileUploader } from '@warlockcode/warui';
import type { Control, Example, Framework } from './examples.js';
import { demos } from './file-uploader-demos.js';

export type Values = Readonly<Record<string, string | boolean | number>>;

export interface DemoContext {
  el: WarFileUploader;
  v: Values;
  target: HTMLElement;
  /** Appends a line to the visible log. */
  log(line: string): void;
}

export interface Demo {
  controls?: readonly Control[];
  /** Properties applied to the uploader from the control values. */
  props?(v: Values): Partial<WarFileUploader> & Record<string, unknown>;
  /** Buttons that drive the uploader from code. */
  actions?: readonly {
    label: string;
    run(c: DemoContext): void | Promise<void>;
  }[];
  /** Runs once after the uploader is attached. */
  setup?(c: DemoContext): void | Promise<void>;
  /** Events to write to the log; defaults to the common set. */
  events?: readonly string[];
  /** Attributes shown in the HTML source. */
  attrs?: string;
  /** Snippets that replace the generic ones. */
  sources?: Partial<Record<Framework, string>>;
  api?: Example['api'];
}

interface Spec {
  featureId: string;
  title: string;
  expectedBehavior: string;
  props?: Record<string, unknown>;
}

const EVENTS = [
  'files-add',
  'files-reject',
  'file-remove',
  'file-retry',
  'files-clear',
];

export function fileUploaderExample(spec: Spec): Example {
  const demo: Demo = demos[spec.featureId] ?? {};
  const attrs = demo.attrs ?? '';
  const open = `<war-file-uploader label="Attachments"${attrs ? ` ${attrs}` : ''}>`;
  const sources: Record<Framework, string> = {
    html: `${open}</war-file-uploader>`,
    react: `<WarFileUploader label="Attachments"${attrs ? ` ${attrs}` : ''} onFilesAdd={(e) => upload(e.detail.files)} />`,
    angular: `<war-file-uploader-angular label="Attachments"${attrs ? ` ${attrs}` : ''}></war-file-uploader-angular>`,
    vue: `<WarFileUploader label="Attachments"${attrs ? ` ${attrs}` : ''} @files-add="upload" />`,
    blazor: `<WarFileUploader Label="Attachments" />`,
  };
  return {
    featureId: spec.featureId,
    title: spec.title,
    description: spec.expectedBehavior,
    expectedBehavior: spec.expectedBehavior,
    status: 'experimental',
    element: 'war-file-uploader',
    api: demo.api ?? [
      {
        kind: 'Property',
        name: 'items',
        type: 'WarFileUploaderItem[]',
        description: 'Rows with status, progress and error.',
      },
    ],
    controls: demo.controls ?? [],
    sources: { ...sources, ...demo.sources },
    async render(target, v) {
      await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const el = doc.createElement('war-file-uploader') as WarFileUploader;
      Object.assign(
        el,
        { label: 'Attachments', multiple: true },
        spec.props,
        demo.props?.(v),
      );
      target.append(el);
      const out = doc.createElement('pre');
      out.setAttribute('role', 'log');
      out.setAttribute('aria-label', 'Event log');
      const log = (line: string): void => {
        out.textContent += `${line}\n`;
      };
      for (const name of demo.events ?? EVENTS)
        el.addEventListener(`war-${name}`, (e) => {
          const d = (e as CustomEvent<Record<string, unknown> | undefined>)
            .detail;
          const summary = d
            ? Object.entries(d)
                .map(
                  ([k, val]) =>
                    `${k}=${Array.isArray(val) ? String(val.length) : typeof val === 'object' ? '{}' : String(val)}`,
                )
                .join(' ')
            : '';
          log(`${name} ${summary}`.trim());
        });
      const ctx: DemoContext = { el, v, target, log };
      if (demo.actions?.length) {
        const row = doc.createElement('div');
        for (const action of demo.actions) {
          const b = doc.createElement('war-button');
          b.setAttribute('type', 'button');
          b.textContent = action.label;
          b.addEventListener('click', () => {
            void Promise.resolve(action.run(ctx)).catch((error: unknown) => {
              log(`error ${error instanceof Error ? error.message : 'failed'}`);
            });
          });
          row.append(b);
        }
        target.append(row);
      }
      target.append(out);
      await demo.setup?.(ctx);
    },
  };
}
