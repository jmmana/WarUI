import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A10-F05',
  'Angular *warCarouselSlide lazy structural template directive',
  'Ten heavy slides are declared, but only the active one and its neighbours are instantiated. Step through and change preloadAdjacent to watch the counter.',
  {
    setup: async ({ s, stage, el, button }) => {
      await import('@angular/compiler');
      const [
        { WarCarousel, WarCarouselSlideDirective },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      s.remove();
      class Host {
        readonly slides = Array.from({ length: 10 }, (_, i) => i);
        readonly reach = signal(1);
        readonly index = signal(0);
        readonly mounted = signal(0);
        changed(event: Event) {
          this.index.set(
            (event as CustomEvent<{ index: number }>).detail.index,
          );
          queueMicrotask(() => this.count());
        }
        count() {
          this.mounted.set(
            document.querySelectorAll('[data-war-mounted]').length,
          );
        }
      }
      const selector = `war-carousel-lazy-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarCarousel, WarCarouselSlideDirective],
        template: `<war-carousel-angular label="Charts" aspectRatio="16/9" [activeIndex]="index()" (slideChange)="changed($event)">
  @for (n of slides; track n) {
    <div *warCarouselSlide="let i = index; preloadAdjacent: reach(); keep: 'destroy'" style="display:grid;place-items:center;block-size:100%;border:1px solid">Chart {{ i + 1 }}</div>
  }
</war-carousel-angular>
<p>{{ mounted() }} of 10 mounted (preloadAdjacent {{ reach() }})</p>`,
      })(Host);
      const host = el(selector);
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      const ref = app.bootstrap(Host, host);
      const instance = ref.instance as InstanceType<typeof Host>;
      for (const value of [0, 1, 2])
        button(`preloadAdjacent ${value}`, () => {
          instance.reach.set(value);
          app.tick();
          setTimeout(() => {
            instance.count();
            app.tick();
          }, 0);
        });
      app.tick();
      setTimeout(() => {
        instance.count();
        app.tick();
      }, 0);
    },
    code: `<war-carousel-angular label="Charts" aspectRatio="16/9" [activeIndex]="index()">\n  @for (n of slides; track n) {\n    <app-revenue-chart *warCarouselSlide="let i = index; preloadAdjacent: 1; keep: 'destroy'" [series]="i" />\n  }\n</war-carousel-angular>`,
  },
);
