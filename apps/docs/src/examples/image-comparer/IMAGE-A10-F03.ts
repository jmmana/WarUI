import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A10-F03',
  'Angular integration',
  'The Angular wrapper mounts and a signal follows its output.',
  {
    setup: async ({ stage, el }) => {
      await import('@angular/compiler');
      const [
        { WarImageComparer },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      stage.replaceChildren();
      class Host {
        readonly count = signal(0);
        readonly data: any = {
          label: 'Framework comparer',
          beforeSrc:
            'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2250%22%3E%3Crect width=%2280%22 height=%2250%22 fill=%22teal%22/%3E%3C/svg%3E',
          afterSrc:
            'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2250%22%3E%3Crect width=%2280%22 height=%2250%22 fill=%22orange%22/%3E%3C/svg%3E',
        };
        happened() {
          this.count.update((n) => n + 1);
        }
      }
      const selector = `war-image-comparer-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarImageComparer],
        template: `<war-image-comparer-angular [beforeSrc]="data.beforeSrc" [afterSrc]="data.afterSrc" (change)="happened()" /><p>Angular signal: {{ count() }} events</p>`,
      })(Host);
      const host = el(selector);
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
    },
    code: "await import('@angular/compiler');\nconst [{ WarImageComparer }, { Component, provideZonelessChangeDetection, signal }, { createApplication }] = await Promise.all([import('@warlockcode/warui-angular'), import('@angular/core'), import('@angular/platform-browser')]);\nstage.replaceChildren();\nclass Host {\n  readonly count = signal(0);\n  readonly data: any = { label: 'Framework comparer', beforeSrc: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2250%22%3E%3Crect width=%2280%22 height=%2250%22 fill=%22teal%22/%3E%3C/svg%3E', afterSrc: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2250%22%3E%3Crect width=%2280%22 height=%2250%22 fill=%22orange%22/%3E%3C/svg%3E' };\n  happened() { this.count.update((n) => n + 1); }\n}\nconst selector = `war-image-comparer-host-${Math.random().toString(36).slice(2, 7)}`;\nComponent({ selector, standalone: true, imports: [WarImageComparer], template: `<war-image-comparer-angular [beforeSrc]=\"data.beforeSrc\" [afterSrc]=\"data.afterSrc\" (change)=\"happened()\" /><p>Angular signal: {{ count() }} events</p>` })(Host);\nconst host = el(selector);\nstage.append(host);\nconst app = await createApplication({ providers: [provideZonelessChangeDetection()] });\napp.bootstrap(Host, host);",
  },
);
