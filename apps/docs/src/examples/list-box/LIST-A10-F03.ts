import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A10-F03',
  'Angular integration',
  'The Angular wrapper mounts and a signal follows (change).',
  {
    attributes: [['label', 'Angular below']],
    setup: async ({ stage, el }) => {
      await import('@angular/compiler');
      const [
        { WarListBox },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      class Host {
        readonly items = ['One', 'Two', 'Three'];
        readonly value = signal('');
        changed(event: Event) {
          this.value.set(
            (event as CustomEvent<{ value: string[] }>).detail.value.join(),
          );
        }
      }
      const selector = `list-box-angular-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarListBox],
        template: `<war-list-box-angular label="Angular list" [items]="items" (change)="changed($event)" /><p>Angular signal: {{ value() }}</p>`,
      })(Host);
      const host = el(selector);
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
      app.tick();
    },
    code: "await import('@angular/compiler');\nconst [{ WarListBox }, { Component, provideZonelessChangeDetection, signal }, { createApplication }] = await Promise.all([import('@warlockcode/warui-angular'), import('@angular/core'), import('@angular/platform-browser')]);\nclass Host {\n  readonly items = ['One', 'Two', 'Three'];\n  readonly value = signal('');\n  changed(event: Event) { this.value.set((event as CustomEvent<{ value: string[] }>).detail.value.join()); }\n}\nconst selector = `list-box-angular-host-${Math.random().toString(36).slice(2, 7)}`;\nComponent({ selector, standalone: true, imports: [WarListBox], template: `<war-list-box-angular label=\"Angular list\" [items]=\"items\" (change)=\"changed($event)\" /><p>Angular signal: {{ value() }}</p>` })(Host);\nconst host = el(selector);\nstage.append(host);\nconst app = await createApplication({ providers: [provideZonelessChangeDetection()] });\napp.bootstrap(Host, host);\napp.tick();",
  },
);
