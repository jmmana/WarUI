import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A10-F04',
  'Angular standalone components (WarCarouselComponent, WarCarouselItemComponent) with Signals',
  'The standalone Angular wrapper binds a signal to activeIndex. Slides are plain content; there is no item component.',
  {
    setup: async ({ s, stage, el }) => {
      await import('@angular/compiler');
      const [
        { WarCarousel },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      s.remove();
      class Host {
        readonly index = signal(0);
        changed(event: Event) {
          this.index.set(
            (event as CustomEvent<{ index: number }>).detail.index,
          );
        }
      }
      const selector = `war-carousel-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarCarousel],
        template: `<war-carousel-angular label="Angular" [activeIndex]="index()" (slideChange)="changed($event)"><div style="padding:2rem;border:1px solid">One</div><div style="padding:2rem;border:1px solid">Two</div></war-carousel-angular><p>Angular signal: {{ index() }}</p>`,
      })(Host);
      const host = el(selector);
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
      app.tick();
    },
    code: 'await import(\'@angular/compiler\');\nconst [{ WarCarousel }, { Component, provideZonelessChangeDetection, signal }, { createApplication }] = await Promise.all([import(\'@warlockcode/warui-angular\'), import(\'@angular/core\'), import(\'@angular/platform-browser\')]);\ns.remove();\nclass Host {\n  readonly index = signal(0);\n  changed(event: Event) { this.index.set((event as CustomEvent<{ index: number }>).detail.index); }\n}\nconst selector = `war-carousel-host-${Math.random().toString(36).slice(2, 7)}`;\nComponent({ selector, standalone: true, imports: [WarCarousel], template: `<war-carousel-angular label="Angular" [activeIndex]="index()" (slideChange)="changed($event)"><div style="padding:2rem;border:1px solid">One</div><div style="padding:2rem;border:1px solid">Two</div></war-carousel-angular><p>Angular signal: {{ index() }}</p>` })(Host);\nconst host = el(selector);\nstage.append(host);\nconst app = await createApplication({ providers: [provideZonelessChangeDetection()] });\napp.bootstrap(Host, host);\napp.tick();',
  },
);
