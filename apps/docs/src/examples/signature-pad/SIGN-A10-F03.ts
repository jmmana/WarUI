import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A10-F03',
  'Angular integration',
  'The Angular wrapper mounts and a signal follows its output.',
  {
    setup: async ({ stage, el }) => {
      await import('@angular/compiler');
      const [
        { WarSignaturePad },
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
        readonly data: any = { label: 'Framework pad' };
        happened() {
          this.count.update((n) => n + 1);
        }
      }
      const selector = `war-signature-pad-host-${Math.random().toString(36).slice(2, 7)}`;
      Component({
        selector,
        standalone: true,
        imports: [WarSignaturePad],
        template: `<war-signature-pad-angular label="Framework pad" (change)="happened()" /><p>Angular signal: {{ count() }} events</p>`,
      })(Host);
      const host = el(selector);
      stage.append(host);
      const app = await createApplication({
        providers: [provideZonelessChangeDetection()],
      });
      app.bootstrap(Host, host);
    },
    code: "await import('@angular/compiler');\nconst [{ WarSignaturePad }, { Component, provideZonelessChangeDetection, signal }, { createApplication }] = await Promise.all([import('@warlockcode/warui-angular'), import('@angular/core'), import('@angular/platform-browser')]);\nstage.replaceChildren();\nclass Host {\n  readonly count = signal(0);\n  readonly data: any = { label: 'Framework pad' };\n  happened() { this.count.update((n) => n + 1); }\n}\nconst selector = `war-signature-pad-host-${Math.random().toString(36).slice(2, 7)}`;\nComponent({ selector, standalone: true, imports: [WarSignaturePad], template: `<war-signature-pad-angular label=\"Framework pad\" (change)=\"happened()\" /><p>Angular signal: {{ count() }} events</p>` })(Host);\nconst host = el(selector);\nstage.append(host);\nconst app = await createApplication({ providers: [provideZonelessChangeDetection()] });\napp.bootstrap(Host, host);",
  },
);
