import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A10-F03',
  'Angular integration',
  'The Angular wrapper mounts and a signal follows (change).',
  {
    setup: async ({ s, stage, button, el }) => {
      await import('@angular/compiler');
      const [
        { WarLightbox },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      const items = s.items;
      class Host {
        readonly items = items;
        readonly index = signal(0);
        readonly opened = signal(false);
        changed(event: Event) {
          this.index.set(
            (event as CustomEvent<{ index: number }>).detail.index,
          );
        }
      }
      const selector = `lightbox-angular-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarLightbox],
        template: `<button type="button" (click)="opened.set(true)">Open Angular viewer</button><war-lightbox-angular mode="dock" [items]="items" [opened]="opened()" (close)="opened.set(false)" (change)="changed($event)" /><p>Angular signal: slide {{ index() + 1 }}</p>`,
      })(Host);
      const host = el(selector);
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
      app.tick();
    },
    code: 'await import(\'@angular/compiler\');\nconst [{ WarLightbox }, { Component, provideZonelessChangeDetection, signal }, { createApplication }] = await Promise.all([import(\'@warlockcode/warui-angular\'), import(\'@angular/core\'), import(\'@angular/platform-browser\')]);\nconst items = s.items;\nclass Host {\n  readonly items = items;\n  readonly index = signal(0);\n  readonly opened = signal(false);\n  changed(event: Event) { this.index.set((event as CustomEvent<{ index: number }>).detail.index); }\n}\nconst selector = `lightbox-angular-host-${Math.random().toString(36).slice(2, 7)}`;\nComponent({ selector, standalone: true, imports: [WarLightbox], template: `<button type="button" (click)="opened.set(true)">Open Angular viewer</button><war-lightbox-angular mode="dock" [items]="items" [opened]="opened()" (close)="opened.set(false)" (change)="changed($event)" /><p>Angular signal: slide {{ index() + 1 }}</p>` })(Host);\nconst host = el(selector);\nstage.append(host);\nconst app = await createApplication({ providers: [provideZonelessChangeDetection()] });\napp.bootstrap(Host, host);\napp.tick();',
  },
);
