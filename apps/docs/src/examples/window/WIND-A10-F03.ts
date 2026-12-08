import {
  frameworkStage,
  onRemoved,
  windowFramework,
} from '../../lib/window-framework-example.js';

export default windowFramework(
  {
    featureId: 'WIND-A10-F03',
    title: 'Angular integration',
    description:
      'The standalone Angular wrapper bound to a signal, with projected content.',
    expectedBehavior:
      'Closing the window updates the Angular signal; Open sets it back.',
    async render(target) {
      await Promise.all([
        import('@angular/compiler'),
        import('@warlockcode/warui'),
      ]);
      const [{ WarWindow }, { Component, signal }, { createApplication }] =
        await Promise.all([
          import('@warlockcode/warui-angular'),
          import('@angular/core'),
          import('@angular/platform-browser'),
        ]);
      const { stage } = frameworkStage(target);
      class Demo {
        readonly open = signal(true);
      }
      Component({
        selector: 'window-angular-demo',
        standalone: true,
        imports: [WarWindow],
        template: `
          <button (click)="open.set(true)">Open</button>
          <war-window-angular boundary="parent" x="10" y="40" width="260" height="160" heading="Angular window"
            [open]="open()" (openChange)="open.set($event)">
            <p>Projected by Angular.</p>
          </war-window-angular>
          <output>signal: {{ open() }}</output>`,
      })(Demo);
      const app = await createApplication();
      onRemoved(target, () => app.destroy());
      app.bootstrap(Demo, stage);
    },
  },
  {
    angular: `<war-window-angular heading="Angular window" [open]="open()"
  (openChange)="open.set($event)">
  <p>Projected by Angular.</p>
</war-window-angular>`,
  },
);
