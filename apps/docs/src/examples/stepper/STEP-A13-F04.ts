import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F04',
  'Angular Adapter: [(activeStep)] with Signals',
  'The Angular wrapper binds a signal. There is no two-way binding on activeStep.',
  {
    setup: async ({ s, stage, el }) => {
      await import('@angular/compiler');
      const [
        { WarStepper },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      s.remove();
      class Host {
        readonly data = [
          { id: 'a', label: 'One', content: 'First' },
          { id: 'b', label: 'Two', content: 'Second' },
        ];
        readonly index = signal(0);
        moved(event: Event) {
          this.index.set((event as CustomEvent<{ to: number }>).detail.to);
        }
      }
      const selector = `war-stepper-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarStepper],
        template: `<war-stepper-angular [steps]="data" [actions]="true" [activeStep]="index()" (stepChange)="moved($event)" /><p>Angular signal: {{ index() }}</p>`,
      })(Host);
      const host = el(selector);
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
      app.tick();
    },
    code: "await import('@angular/compiler');\nconst [{ WarStepper }, { Component, provideZonelessChangeDetection, signal }, { createApplication }] = await Promise.all([import('@warlockcode/warui-angular'), import('@angular/core'), import('@angular/platform-browser')]);\ns.remove();\nclass Host {\n  readonly data = [{ id: 'a', label: 'One', content: 'First' }, { id: 'b', label: 'Two', content: 'Second' }];\n  readonly index = signal(0);\n  moved(event: Event) { this.index.set((event as CustomEvent<{ to: number }>).detail.to); }\n}\nconst selector = `war-stepper-host-${Math.random().toString(36).slice(2, 7)}`;\nComponent({ selector, standalone: true, imports: [WarStepper], template: `<war-stepper-angular [steps]=\"data\" [actions]=\"true\" [activeStep]=\"index()\" (stepChange)=\"moved($event)\" /><p>Angular signal: {{ index() }}</p>` })(Host);\nconst host = el(selector);\nstage.append(host);\nconst app = await createApplication({ providers: [provideZonelessChangeDetection()] });\napp.bootstrap(Host, host);\napp.tick();",
  },
);
