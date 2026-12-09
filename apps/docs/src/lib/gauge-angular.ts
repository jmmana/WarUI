// Imports the built Angular package, so the fast docs tests do not load it.
import { cleanupOnRemoval } from './empty-state-framework-example.js';
import { entry, gauge } from './gauge-example.js';

export const f04 = gauge({
  id: 'GAUG-A08-F04',
  title: 'Angular signals and [(value)] binding',
  expected:
    'A real zoneless Angular app: the signal and the gauge stay in sync.',
  async setup({ element, doc, target }) {
    await import('@angular/compiler');
    const [{ WarGauge }, core, { createApplication }] = await Promise.all([
      import('@warlockcode/warui-angular'),
      import('@angular/core'),
      import('@angular/platform-browser'),
    ]);
    element.remove();
    class Demo {
      readonly value = core.signal(40);
      add() {
        this.value.update((v) => (v + 10) % 100);
      }
      set(next: number | null) {
        this.value.set(next ?? 0);
      }
    }
    core.Component({
      selector: 'gauge-angular-demo',
      standalone: true,
      imports: [WarGauge],
      template: `<war-gauge-angular [value]="value()" (valueChange)="set($event)" [interactive]="true" label="Angular" />
        <button type="button" (click)="add()">Add 10</button>
        <output aria-label="Angular state">signal {{ value() }}</output>`,
    })(Demo);
    const host = doc.createElement('gauge-angular-demo');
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
import { WarGauge } from '@warlockcode/warui-angular';

@Component({
  selector: 'example-root',
  imports: [WarGauge],
  template: \`<war-gauge-angular [(value)]="value" [interactive]="true" />\`,
})
export class Example {
  readonly value = signal(40);
}`,
  },
});
