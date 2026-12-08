// Imports the built Angular package, so the fast docs tests do not load it.
import { cleanupOnRemoval } from './empty-state-framework-example.js';
import { entry, scroll } from './scroll-area-example.js';

const items = Array.from({ length: 20 }, (_, i) => `Item ${i + 1}`);

export const f03 = scroll({
  id: 'SCRO-A08-F03',
  title: 'Angular standalone component with signals',
  expected:
    'A real zoneless Angular app: signals add rows and (reachEnd) counts.',
  async setup({ element, doc, target }) {
    await import('@angular/compiler');
    const [{ WarScrollArea }, core, { createApplication }] = await Promise.all([
      import('@warlockcode/warui-angular'),
      import('@angular/core'),
      import('@angular/platform-browser'),
    ]);
    element.remove();
    class Demo {
      readonly items = core.signal(items.slice(0, 10));
      readonly ends = core.signal(0);
      add() {
        this.items.update((list) => [...list, `Item ${list.length + 1}`]);
      }
    }
    core.Component({
      selector: 'scroll-area-angular-demo',
      standalone: true,
      imports: [WarScrollArea],
      template: `<war-scroll-area-angular [height]="140" label="Angular list" (reachEnd)="ends.set(ends() + 1)">
          @for (item of items(); track item) { <div>{{ item }}</div> }
        </war-scroll-area-angular>
        <button type="button" (click)="add()">Add row</button>
        <output aria-label="Angular state">rows {{ items().length }}, reached end {{ ends() }}</output>`,
    })(Demo);
    const host = doc.createElement('scroll-area-angular-demo');
    target.append(host);
    const app = await createApplication({
      providers: [core.provideZonelessChangeDetection()],
    });
    app.bootstrap(Demo, host);
    cleanupOnRemoval(target, () => app.destroy());
  },
  sources: {
    angular: `import '${entry}';
import { Component, signal } from '@angular/core';
import { WarScrollArea } from '@warlockcode/warui-angular';

@Component({
  selector: 'example-root',
  imports: [WarScrollArea],
  template: \`<war-scroll-area-angular [height]="240" (reachEnd)="more()">
    @for (item of items(); track item) { <div>{{ item }}</div> }
  </war-scroll-area-angular>\`,
})
export class Example {
  readonly items = signal(['One', 'Two']);
  more() { this.items.update((list) => [...list, 'More']); }
}`,
  },
});
