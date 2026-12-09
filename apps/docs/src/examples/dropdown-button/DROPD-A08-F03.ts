import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A08-F03',
  'Angular integration',
  'The Angular wrapper mounts and a signal follows (select).',
  {
    setup: async ({ stage, el }) => {
      await import('@angular/compiler');
      const [
        { WarDropdownButton },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      class Host {
        readonly items = [
          { id: 'one', label: 'One' },
          { id: 'two', label: 'Two' },
        ];
        readonly chosen = signal('');
        picked(event: Event) {
          this.chosen.set((event as CustomEvent<{ id: string }>).detail.id);
        }
      }
      const selector = `dropdown-button-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarDropdownButton],
        template: `<war-dropdown-button-angular label="Angular menu" [items]="items" (select)="picked($event)" /><p>Angular signal: {{ chosen() }}</p>`,
      })(Host);
      const host = el(selector);
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
      app.tick();
    },
    code: "await import('@angular/compiler');\nconst [{ WarDropdownButton }, { Component, provideZonelessChangeDetection, signal }, { createApplication }] = await Promise.all([import('@warlockcode/warui-angular'), import('@angular/core'), import('@angular/platform-browser')]);\nclass Host {\n  readonly items = [{ id: 'one', label: 'One' }, { id: 'two', label: 'Two' }];\n  readonly chosen = signal('');\n  picked(event: Event) { this.chosen.set((event as CustomEvent<{ id: string }>).detail.id); }\n}\nconst selector = `dropdown-button-host-${Math.random().toString(36).slice(2, 7)}`;\nComponent({ selector, standalone: true, imports: [WarDropdownButton], template: `<war-dropdown-button-angular label=\"Angular menu\" [items]=\"items\" (select)=\"picked($event)\" /><p>Angular signal: {{ chosen() }}</p>` })(Host);\nconst host = el(selector);\nstage.append(host);\nconst app = await createApplication({ providers: [provideZonelessChangeDetection()] });\napp.bootstrap(Host, host);\napp.tick();",
  },
);
