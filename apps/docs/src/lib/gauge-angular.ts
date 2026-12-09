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

export const f05 = gauge({
  id: 'GAUG-A08-F05',
  title: 'Angular reactive forms and center content',
  expected:
    'Values outside 10 to 90 make the FormControl invalid; the center text follows it.',
  async setup({ element, doc, target }) {
    await import('@angular/compiler');
    const [{ WarGauge }, core, { createApplication }, forms] =
      await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
        import('@angular/forms'),
      ]);
    element.remove();
    class Demo {
      readonly pressure = new forms.FormControl(50, [
        forms.Validators.min(10),
        forms.Validators.max(90),
      ]);
      readonly tick = core.signal(0);
      constructor() {
        this.pressure.events.subscribe(() => this.tick.update((n) => n + 1));
      }
      state() {
        this.tick();
        const c = this.pressure;
        return `${c.value} ${c.status} ${c.touched ? 'touched' : 'untouched'}`;
      }
      toggle() {
        if (this.pressure.disabled) this.pressure.enable();
        else this.pressure.disable();
      }
    }
    core.Component({
      selector: 'gauge-forms-demo',
      standalone: true,
      imports: [WarGauge, forms.ReactiveFormsModule],
      template: `<war-gauge-angular [formControl]="pressure" [interactive]="true" label="Pressure">
          <strong slot="center">{{ state() }}</strong>
        </war-gauge-angular>
        <button type="button" (click)="pressure.setValue(95)">Set 95</button>
        <button type="button" (click)="toggle()">Disable or enable</button>
        <button type="button" (click)="pressure.reset(50)">Reset form</button>
        <output aria-label="Angular state">{{ state() }}</output>`,
    })(Demo);
    const host = doc.createElement('gauge-forms-demo');
    target.append(host);
    const app = await createApplication({
      providers: [core.provideZonelessChangeDetection()],
    });
    app.bootstrap(Demo, host);
    cleanupOnRemoval(target, () => app.destroy());
  },
  sources: {
    angular: `import '${entry}';
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { WarGauge } from '@warlockcode/warui-angular';

@Component({
  selector: 'example-root',
  imports: [WarGauge, ReactiveFormsModule],
  template: \`<war-gauge-angular [formControl]="pressure" [interactive]="true">
    <strong slot="center">{{ pressure.value }}</strong>
  </war-gauge-angular>\`,
})
export class Example {
  readonly pressure = new FormControl(50, [Validators.min(10), Validators.max(90)]);
}`,
  },
});
