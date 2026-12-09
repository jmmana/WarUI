import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A10-F03',
  'Angular integration',
  'The Angular wrapper mounts and a signal follows the output.',
  {
    setup: async ({ stage, el }) => {
      await import('@angular/compiler');
      const [
        { WarTour },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      const data = [
        { title: 'Inside a framework', text: 'Press Next.' },
        { title: 'Second step' },
      ];
      class Host {
        readonly data = data;
        readonly seen = signal('nothing yet');
        changed(event: Event) {
          this.seen.set(
            JSON.stringify((event as CustomEvent).detail).slice(0, 60),
          );
        }
      }
      const selector = `war-tour-angular-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarTour],
        template: `<war-tour-angular [steps]="data" mode="inline" [opened]="true" (stepChange)="changed($event)" /><p>Angular signal: {{ seen() }}</p>`,
      })(Host);
      const host = el(selector);
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
      app.tick();
    },
    code: "await import('@angular/compiler');\nconst [{ WarTour }, { Component, provideZonelessChangeDetection, signal }, { createApplication }] = await Promise.all([import('@warlockcode/warui-angular'), import('@angular/core'), import('@angular/platform-browser')]);\nconst data = [{ title: 'Inside a framework', text: 'Press Next.' }, { title: 'Second step' }];\nclass Host {\n  readonly data = data;\n  readonly seen = signal('nothing yet');\n  changed(event: Event) { this.seen.set(JSON.stringify((event as CustomEvent).detail).slice(0, 60)); }\n}\nconst selector = `war-tour-angular-host-${Math.random().toString(36).slice(2, 7)}`;\nComponent({ selector, standalone: true, imports: [WarTour], template: `<war-tour-angular [steps]=\"data\" mode=\"inline\" [opened]=\"true\" (stepChange)=\"changed($event)\" /><p>Angular signal: {{ seen() }}</p>` })(Host);\nconst host = el(selector);\nstage.append(host);\nconst app = await createApplication({ providers: [provideZonelessChangeDetection()] });\napp.bootstrap(Host, host);\napp.tick();",
  },
);
