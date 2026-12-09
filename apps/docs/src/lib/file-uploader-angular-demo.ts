/** Angular demo of the file uploader. Loaded on demand: it needs the built Angular wrapper. */
import type { DemoContext } from './file-uploader-example.js';

export async function setupAngular({ el, target, log }: DemoContext) {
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
}
