/** Angular integration demo, loaded on demand: it needs the built wrapper package. */
import { cleanupOnRemoval } from './empty-state-framework-example.js';
import type { DemoContext } from './file-uploader-example.js';

export async function setup({ el, target, log }: DemoContext): Promise<void> {
  await import('@angular/compiler');
  const [{ WarFileUploader }, core, { createApplication }] = await Promise.all([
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
  const host = target.ownerDocument.createElement('file-uploader-angular-demo');
  el.replaceWith(host);
  const app = await createApplication({
    providers: [core.provideZonelessChangeDetection()],
  });
  app.bootstrap(Demo, host);
  cleanupOnRemoval(target, () => app.destroy());
}
