/** Framework integration demos. */
import type { WarFileUploader } from '@warlockcode/warui';
import type { Demo } from './file-uploader-example.js';
import { checkbox, sample } from './file-uploader-samples.js';

const add: NonNullable<Demo['actions']>[number] = {
  label: 'Add a file',
  run: ({ el }) => {
    el.addFiles([sample('report.txt')]);
  },
};

export const demosA10: Record<string, Demo> = {
  'FILEU-A10-F01': {
    actions: [add],
    sources: {
      html: `<war-file-uploader></war-file-uploader>\n<script type="module">\n  import '@warlockcode/warui/components/file-uploader/war-file-uploader';\n  const el = document.querySelector('war-file-uploader');\n  el.multiple = true;\n  el.addEventListener('war-files-add', (e) => console.log(e.detail.files));\n</script>`,
    },
  },
  'FILEU-A10-F03': {
    events: [],
    actions: [
      {
        label: 'Add through the Angular component',
        run: ({ target }) => {
          target
            .querySelector<WarFileUploader>('war-file-uploader')
            ?.addFiles([sample('angular.txt')]);
        },
      },
      {
        label: 'Finish the uploads (updates the form)',
        run: ({ target }) => {
          const node =
            target.querySelector<WarFileUploader>('war-file-uploader');
          if (node)
            node.items = node.items.map((item) => ({
              ...item,
              status: 'done' as const,
            }));
        },
      },
    ],
    setup: async ({ el, target, log }) => {
      await import('@angular/compiler');
      const [
        { WarFileUploader: AngularUploader },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
        { FormControl, ReactiveFormsModule },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
        import('@angular/forms'),
      ]);
      class Host {
        readonly control = new FormControl<string[]>([]);
        readonly state = signal('pristine, untouched');
        constructor() {
          this.control.valueChanges.subscribe(() =>
            this.state.set(
              `${this.control.dirty ? 'dirty' : 'pristine'}, form value ${JSON.stringify(this.control.value)}`,
            ),
          );
        }
        added(event: CustomEvent<{ files: File[] }>) {
          log(
            `Angular output filesAdd: ${event.detail.files.map((f) => f.name).join(', ')}`,
          );
        }
      }
      const selector = `uploader-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [AngularUploader, ReactiveFormsModule],
        template: `<war-file-uploader-angular label="Angular uploader" [multiple]="true" [formControl]="control" (filesAdd)="added($event)" /><p>Form state: {{ state() }}</p>`,
      })(Host);
      const host = target.ownerDocument.createElement(selector);
      el.replaceWith(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
      app.tick();
    },
    sources: {
      angular: `<war-file-uploader-angular label="Angular uploader" [multiple]="true" [formControl]="control" (filesAdd)="added($event)" />\n<p>Form state: {{ state() }}</p>`,
    },
  },
  'FILEU-A10-F04': {
    events: [],
    actions: [
      {
        label: 'Add through the Vue component',
        run: ({ target }) => {
          target
            .querySelector<WarFileUploader>('war-file-uploader')
            ?.addFiles([sample('vue.txt')]);
        },
      },
    ],
    setup: async ({ el, target, log }) => {
      const [{ WarFileUploader }, { createApp, h }] = await Promise.all([
        import('@warlockcode/warui-vue'),
        import('vue'),
      ]);
      const host = target.ownerDocument.createElement('div');
      el.replaceWith(host);
      createApp({
        render: () =>
          h(WarFileUploader, {
            label: 'Vue uploader',
            multiple: true,
            onFilesAdd: (e: CustomEvent<{ files: File[] }>) => {
              log(
                `Vue received ${e.detail.files.map((f) => f.name).join(', ')}`,
              );
            },
          }),
      }).mount(host);
    },
    sources: {
      vue: `<WarFileUploader label="Vue uploader" :multiple="true" @files-add="onAdd" />`,
    },
  },
  'FILEU-A10-F06': {
    actions: [add],
    setup: async ({ el, log }) => {
      const { connectField } = await import('@warlockcode/warui');
      connectField(el, {
        onChange: (files) => {
          log(`field value: [${files.map((f) => f.name).join(', ')}]`);
        },
        onBlur: () => {
          log('field touched');
        },
      });
    },
    sources: {
      react: `connectField(ref.current, { onChange: field.onChange, onBlur: field.onBlur });`,
    },
  },
  'FILEU-A10-F07': {
    events: [],
    actions: [
      {
        label: 'Check hydration',
        run: ({ target, log }) => {
          const node =
            target.querySelector<WarFileUploader>('war-file-uploader');
          log(`label after upgrade: ${node?.label ?? ''}`);
        },
      },
    ],
    setup: ({ el, target, log }) => {
      const doc = target.ownerDocument;
      const host = doc.createElement('div');
      // What a server would send, before any script ran.
      host.innerHTML =
        '<war-file-uploader label="Rendered on the server" multiple></war-file-uploader>';
      el.replaceWith(host);
      log(`hydrated: ${String(host.firstElementChild?.shadowRoot !== null)}`);
    },
  },
  'FILEU-A10-F08': {
    events: [],
    actions: [add],
    setup: async ({ el, log }) => {
      const { onUploader } = await import('@warlockcode/warui');
      onUploader(el, 'war-files-add', (e) => {
        log(`typed: ${String(e.detail.items[0]?.size)} bytes`);
      });
    },
  },
  'FILEU-A10-F09': {
    events: ['file-uploaded'],
    actions: [add],
    setup: async ({ el, log }) => {
      const { adaptUploader } = await import('@warlockcode/warui');
      el.transport = adaptUploader((file, hooks) => {
        // Stands for tus, an SDK or any function that uploads a File.
        log(`library uploading ${file.name}`);
        hooks.onProgress(file.size);
        return Promise.resolve({ id: file.name });
      });
    },
  },
  'FILEU-A10-F10': {
    events: ['file-uploaded'],
    setup: async ({ el }) => {
      const { faultTransport } = await import('@warlockcode/warui');
      el.transport = faultTransport({ latency: 1500 });
    },
    actions: [
      add,
      {
        label: 'Move into a micro-frontend',
        run: ({ el, target, log }) => {
          const host = target.ownerDocument.createElement('section');
          target.append(host);
          host.attachShadow({ mode: 'open' }).append(el);
          log('moved into another shadow root');
        },
      },
    ],
  },
  'FILEU-A10-F11': {
    events: [],
    controls: [checkbox('log', 'Log loading')],
    setup: ({ el, target, log, v }) => {
      const doc = target.ownerDocument;
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = 'Load on demand';
      button.addEventListener('click', () => {
        void import('@warlockcode/warui/components/file-uploader/war-file-uploader').then(
          () => {
            if (v.log === true) log('module loaded');
            button.replaceWith(el);
          },
        );
      });
      el.replaceWith(button);
    },
    sources: {
      html: `const load = () => import('@warlockcode/warui/components/file-uploader/war-file-uploader');`,
    },
  },
};
