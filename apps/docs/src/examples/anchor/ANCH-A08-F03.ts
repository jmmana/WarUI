import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A08-F03',
  'Angular integration',
  'The Angular wrapper mounts and a signal follows (change).',
  {
    setup: async ({ d, stage, el }) => {
      await import('@angular/compiler');
      const [
        { WarAnchor },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      const article = d.container as HTMLElement;
      class Host {
        readonly items = [
          { id: 'usage', label: 'Usage' },
          { id: 'reference', label: 'Reference' },
        ];
        readonly box = article;
        readonly active = signal('');
        changed(event: Event) {
          this.active.set(
            (event as CustomEvent<{ value: string }>).detail.value,
          );
        }
      }
      const selector = `anchor-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarAnchor],
        template: `<war-anchor-angular label="Angular list" [items]="items" [container]="box" (change)="changed($event)" /><p>Angular signal: {{ active() }}</p>`,
      })(Host);
      const host = el(selector, '', { style: 'order:3' });
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
      app.tick();
    },
    code: "await import('@angular/compiler');\nconst [{ WarAnchor }, { Component, provideZonelessChangeDetection, signal }, { createApplication }] = await Promise.all([import('@warlockcode/warui-angular'), import('@angular/core'), import('@angular/platform-browser')]);\nconst article = d.container as HTMLElement;\nclass Host {\n  readonly items = [{ id: 'usage', label: 'Usage' }, { id: 'reference', label: 'Reference' }];\n  readonly box = article;\n  readonly active = signal('');\n  changed(event: Event) { this.active.set((event as CustomEvent<{ value: string }>).detail.value); }\n}\nconst selector = `anchor-host-${Math.random().toString(36).slice(2, 7)}`;\nComponent({ selector, standalone: true, imports: [WarAnchor], template: `<war-anchor-angular label=\"Angular list\" [items]=\"items\" [container]=\"box\" (change)=\"changed($event)\" /><p>Angular signal: {{ active() }}</p>` })(Host);\nconst host = el(selector, '', { style: 'order:3' });\nstage.append(host);\nconst app = await createApplication({ providers: [provideZonelessChangeDetection()] });\napp.bootstrap(Host, host);\napp.tick();",
  },
);
