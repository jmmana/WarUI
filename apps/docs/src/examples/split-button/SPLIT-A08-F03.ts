import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A08-F03',
  'Angular standalone components (WarSplitButtonComponent, WarMenuItemComponent) with Signals',
  'The Angular component mounts and a signal follows (select).',
  {
    setup: async ({ stage, el }) => {
      await import('@angular/compiler');
      const [
        { WarSplitButton },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      class Host {
        readonly items = [{ id: 'publish', label: 'Publish' }];
        readonly last = signal('');
        picked(event: Event) {
          this.last.set((event as CustomEvent<{ id: string }>).detail.id);
        }
      }
      const selector = `split-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarSplitButton],
        template: `<war-split-button-angular label="Angular split" [items]="items" (select)="picked($event)" /><p>Angular signal: {{ last() }}</p>`,
      })(Host);
      const host = el(selector);
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
      app.tick();
    },
    code: "await import('@angular/compiler');\nconst [{ WarSplitButton }, { Component, provideZonelessChangeDetection, signal }, { createApplication }] = await Promise.all([import('@warlockcode/warui-angular'), import('@angular/core'), import('@angular/platform-browser')]);\nclass Host {\n  readonly items = [{ id: 'publish', label: 'Publish' }];\n  readonly last = signal('');\n  picked(event: Event) { this.last.set((event as CustomEvent<{ id: string }>).detail.id); }\n}\nconst selector = `split-host-${Math.random().toString(36).slice(2, 7)}`;\nComponent({ selector, standalone: true, imports: [WarSplitButton], template: `<war-split-button-angular label=\"Angular split\" [items]=\"items\" (select)=\"picked($event)\" /><p>Angular signal: {{ last() }}</p>` })(Host);\nconst host = el(selector);\nstage.append(host);\nconst app = await createApplication({ providers: [provideZonelessChangeDetection()] });\napp.bootstrap(Host, host);\napp.tick();",
  },
);
