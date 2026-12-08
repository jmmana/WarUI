import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A08-F03',
  'Angular 17+ standalone component (@warui/angular WarSpeedDialComponent)',
  'The Angular wrapper mounts and a signal follows (select).',
  {
    setup: async ({ stage, el }) => {
      await import('@angular/compiler');
      const [
        { WarSpeedDial },
        { Component, provideZonelessChangeDetection, signal },
        { createApplication },
      ] = await Promise.all([
        import('@warlockcode/warui-angular'),
        import('@angular/core'),
        import('@angular/platform-browser'),
      ]);
      class Host {
        readonly actions = [{ id: 'one', label: 'One', icon: '1' }];
        readonly chosen = signal('');
        picked(event: Event) {
          this.chosen.set((event as CustomEvent<{ id: string }>).detail.id);
        }
      }
      const selector = `speed-dial-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarSpeedDial],
        template: `<war-speed-dial-angular label="Angular dial" icon="+" [actions]="actions" (select)="picked($event)" /><p>Angular signal: {{ chosen() }}</p>`,
      })(Host);
      const host = el(selector, '', { style: 'margin-block-start:10rem' });
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
      app.tick();
    },
    code: "await import('@angular/compiler');\nconst [{ WarSpeedDial }, { Component, provideZonelessChangeDetection, signal }, { createApplication }] = await Promise.all([import('@warlockcode/warui-angular'), import('@angular/core'), import('@angular/platform-browser')]);\nclass Host {\n  readonly actions = [{ id: 'one', label: 'One', icon: '1' }];\n  readonly chosen = signal('');\n  picked(event: Event) { this.chosen.set((event as CustomEvent<{ id: string }>).detail.id); }\n}\nconst selector = `speed-dial-host-${Math.random().toString(36).slice(2, 7)}`;\nComponent({ selector, standalone: true, imports: [WarSpeedDial], template: `<war-speed-dial-angular label=\"Angular dial\" icon=\"+\" [actions]=\"actions\" (select)=\"picked($event)\" /><p>Angular signal: {{ chosen() }}</p>` })(Host);\nconst host = el(selector, '', { style: 'margin-block-start:10rem' });\nstage.append(host);\nconst app = await createApplication({ providers: [provideZonelessChangeDetection()] });\napp.bootstrap(Host, host);\napp.tick();",
  },
);
