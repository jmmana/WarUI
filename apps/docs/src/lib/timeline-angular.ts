// Imports the built Angular package, so the fast docs tests do not load it.
import { cleanupOnRemoval } from './empty-state-framework-example.js';
import { entry, releases, timeline } from './timeline-example.js';

export const f03 = timeline({
  id: 'TIMEL-A10-F03',
  title: 'Angular integration',
  expected:
    'A real zoneless Angular app: [value] and (valueChange) stay in sync.',
  async setup({ element, doc, target }) {
    await import('@angular/compiler');
    const [{ WarTimeline }, core, { createApplication }] = await Promise.all([
      import('@warlockcode/warui-angular'),
      import('@angular/core'),
      import('@angular/platform-browser'),
    ]);
    element.remove();
    class Demo {
      readonly events = releases;
      readonly selected = core.signal('');
      pick(id: string) {
        this.selected.set(id);
      }
    }
    core.Component({
      selector: 'timeline-angular-demo',
      standalone: true,
      imports: [WarTimeline],
      template: `<war-timeline-angular [events]="events" variant="compact" [value]="selected()" (valueChange)="pick($event)" />
        <button type="button" (click)="pick('launch')">Select launch</button>
        <output aria-label="Angular state">selected {{ selected() }}</output>`,
    })(Demo);
    const host = doc.createElement('timeline-angular-demo');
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
import { WarTimeline } from '@warlockcode/warui-angular';

@Component({
  selector: 'example-root',
  imports: [WarTimeline],
  template: \`<war-timeline-angular [events]="events" [(value)]="selected" />\`,
})
export class Example {
  readonly events = [{ id: 'beta', title: 'Beta', start: '2026-04-20' }];
  readonly selected = signal('');
}`,
  },
});
