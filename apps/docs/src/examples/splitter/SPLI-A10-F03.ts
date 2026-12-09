import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A10-F03',
  'Angular integration',
  'The Angular wrapper mounts and a signal follows the output.',
  {
    setup: async ({ s, stage, el }) => {
      await import('@angular/compiler');
      const [
        { WarSplitter },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      s.remove();
      class Host {
        readonly data = [
          { title: 'One', text: 'First pane' },
          { title: 'Two', text: 'Second pane' },
        ];
        readonly moves = signal(0);
        moved() {
          this.moves.update((n) => n + 1);
        }
      }
      const selector = `war-splitter-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarSplitter],
        template: `<war-splitter-angular [panes]="data" (resizeEnd)="moved()" /><p>Angular signal: {{ moves() }} moves</p>`,
      })(Host);
      const host = el(selector);
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
      app.tick();
    },
    code: "await import('@angular/compiler');\nconst [{ WarSplitter }, { Component, provideZonelessChangeDetection, signal }, { createApplication }] = await Promise.all([import('@warlockcode/warui-angular'), import('@angular/core'), import('@angular/platform-browser')]);\ns.remove();\nclass Host {\n  readonly data = [{ title: 'One', text: 'First pane' }, { title: 'Two', text: 'Second pane' }];\n  readonly moves = signal(0);\n  moved() { this.moves.update((n) => n + 1); }\n}\nconst selector = `war-splitter-host-${Math.random().toString(36).slice(2, 7)}`;\nComponent({ selector, standalone: true, imports: [WarSplitter], template: `<war-splitter-angular [panes]=\"data\" (resizeEnd)=\"moved()\" /><p>Angular signal: {{ moves() }} moves</p>` })(Host);\nconst host = el(selector);\nstage.append(host);\nconst app = await createApplication({ providers: [provideZonelessChangeDetection()] });\napp.bootstrap(Host, host);\napp.tick();",
  },
);
