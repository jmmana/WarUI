import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A10-F03',
  'Angular integration',
  'The Angular wrapper mounts and a signal follows (change).',
  {
    attributes: [['label', 'Angular below']],
    setup: async ({ stage, el }) => {
      await import('@angular/compiler');
      const [
        { WarInputGroup },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      class Host {
        readonly value = signal('');
        changed(event: Event) {
          this.value.set(
            (event as CustomEvent<{ value: string }>).detail.value,
          );
        }
      }
      const selector = `input-group-angular-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarInputGroup],
        template: `<war-input-group-angular label="Angular field" (change)="changed($event)" /><p>Angular signal: {{ value() }}</p>`,
      })(Host);
      const host = el(selector);
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
      app.tick();
    },
    code: "await import('@angular/compiler');\nconst [{ WarInputGroup }, { Component, provideZonelessChangeDetection, signal }, { createApplication }] = await Promise.all([import('@warlockcode/warui-angular'), import('@angular/core'), import('@angular/platform-browser')]);\nclass Host { readonly value = signal(''); changed(event: Event) { this.value.set((event as CustomEvent<{ value: string }>).detail.value); } }\nconst selector = `input-group-angular-host-${Math.random().toString(36).slice(2, 7)}`;\nComponent({ selector, standalone: true, imports: [WarInputGroup], template: `<war-input-group-angular label=\"Angular field\" (change)=\"changed($event)\" /><p>Angular signal: {{ value() }}</p>` })(Host);\nconst host = el(selector);\nstage.append(host);\nconst app = await createApplication({ providers: [provideZonelessChangeDetection()] });\napp.bootstrap(Host, host);\napp.tick();",
  },
);
