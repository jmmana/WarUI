/** Framework integration demos. */
import type { WarFileUploader } from '@warlockcode/warui';
import { cleanupOnRemoval } from './empty-state-framework-example.js';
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
    ],
    setup: async ({ el, target, log }) => {
      await import('@angular/compiler');
      const [{ WarFileUploader }, core, { createApplication }] =
        await Promise.all([
          import('@warlockcode/warui-angular'),
          import('@angular/core'),
          import('@angular/platform-browser'),
        ]);
      class Demo {
        add(event: CustomEvent<unknown>) {
          const { files } = event.detail as { files: File[] };
          log(`Angular received ${files.map((f) => f.name).join(', ')}`);
        }
      }
      core.Component({
        selector: 'file-uploader-angular-demo',
        standalone: true,
        imports: [WarFileUploader],
        template: `<war-file-uploader-angular label="Angular uploader" [multiple]="true" (filesAdd)="add($event)" />`,
      })(Demo);
      const host = target.ownerDocument.createElement(
        'file-uploader-angular-demo',
      );
      el.replaceWith(host);
      const app = await createApplication({
        providers: [core.provideZonelessChangeDetection()],
      });
      app.bootstrap(Demo, host);
      cleanupOnRemoval(target, () => app.destroy());
    },
    sources: {
      angular: `import { Component } from '@angular/core';
import { WarFileUploader } from '@warlockcode/warui-angular';

@Component({
  selector: 'example-root',
  imports: [WarFileUploader],
  template: \`<war-file-uploader-angular label="Attachments" [multiple]="true" (filesAdd)="add($event)" />\`,
})
export class Example {
  add(event: CustomEvent<unknown>) {}
}`,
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
