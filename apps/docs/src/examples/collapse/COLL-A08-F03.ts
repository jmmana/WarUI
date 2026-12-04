import { check } from '../../lib/element-example.js';
import {
  cleanupOnRemoval,
  entry,
  frameworkExample,
} from '../../lib/collapse-framework-example.js';

export default frameworkExample(
  {
    featureId: 'COLL-A08-F03',
    title: 'Angular signals and projection',
    description:
      'Bind an Angular signal to a standalone wrapper and project supporting content.',
    expectedBehavior:
      'Toggling the panel updates the Angular signal. The panel follows the signal when binding is enabled.',
    controls: [check('binding', 'Bind open to the signal', true)],
    async render(target, { binding }) {
      await Promise.all([
        import('@angular/compiler'),
        import('@warlockcode/warui/components/collapse/war-collapse'),
      ]);
      const [{ WarCollapse }, { Component, signal }, { createApplication }] =
        await Promise.all([
          import('@warlockcode/warui-angular'),
          import('@angular/core'),
          import('@angular/platform-browser'),
        ]);
      class Demo {
        readonly open = signal(false);
        readonly bound = binding === true;
      }
      Component({
        selector: 'collapse-angular-demo',
        standalone: true,
        imports: [WarCollapse],
        template: `
        <war-collapse-angular label="Details" [open]="bound ? open() : undefined"
          (toggle)="open.set($event.detail.open)">
          <p>Projected by the Angular host.</p>
        </war-collapse-angular>
        <output aria-label="Angular state">{{ open() ? 'open' : 'closed' }}</output>
      `,
      })(Demo);
      const app = await createApplication();
      if (!target.isConnected) {
        app.destroy();
        return;
      }
      app.bootstrap(Demo, target);
      cleanupOnRemoval(target, () => app.destroy());
    },
  },
  {
    angular: `import '${entry}';
import { Component, signal } from '@angular/core';
import { WarCollapse } from '@warlockcode/warui-angular';

@Component({
  selector: 'collapse-example',
  imports: [WarCollapse],
  template: \`
    <war-collapse-angular label="Details" [open]="open()"
      (toggle)="open.set($event.detail.open)">
      <p>Projected text</p>
    </war-collapse-angular>
  \`,
})
export class Example {
  readonly open = signal(false);
}`,
  },
);
