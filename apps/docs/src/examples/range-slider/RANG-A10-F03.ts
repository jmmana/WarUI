import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A10-F03',
  'Angular integration',
  'The Angular wrapper mounts and a signal follows (change).',
  {
    attributes: [['label', 'Angular below']],
    setup: async ({ stage, el }) => {
      await import('@angular/compiler');
      const [
        { WarRangeSlider },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      class Host {
        readonly value = signal('20,80');
        changed(event: Event) {
          this.value.set(
            String((event as CustomEvent<{ value: unknown }>).detail.value),
          );
        }
      }
      const selector = `range-slider-angular-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarRangeSlider],
        template: `<war-range-slider-angular label="Angular range" (change)="changed($event)" /><p>Angular signal: {{ value() }}</p>`,
      })(Host);
      const host = el(selector);
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
      app.tick();
    },
    code: "await import('@angular/compiler');\nconst [{ WarRangeSlider }, { Component, provideZonelessChangeDetection, signal }, { createApplication }] = await Promise.all([import('@warlockcode/warui-angular'), import('@angular/core'), import('@angular/platform-browser')]);\nclass Host {\n  readonly value = signal('20,80');\n  changed(event: Event) { this.value.set(String((event as CustomEvent<{ value: unknown }>).detail.value)); }\n}\nconst selector = `range-slider-angular-host-${Math.random().toString(36).slice(2, 7)}`;\nComponent({ selector, standalone: true, imports: [WarRangeSlider], template: `<war-range-slider-angular label=\"Angular range\" (change)=\"changed($event)\" /><p>Angular signal: {{ value() }}</p>` })(Host);\nconst host = el(selector);\nstage.append(host);\nconst app = await createApplication({ providers: [provideZonelessChangeDetection()] });\napp.bootstrap(Host, host);\napp.tick();",
  },
);
