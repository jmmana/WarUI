import { check } from '../../lib/element-example.js';
import {
  cleanupOnRemoval,
  entry,
  frameworkExample,
} from '../../lib/empty-state-framework-example.js';

export default frameworkExample(
  {
    featureId: 'EMPT-A08-F03',
    title: 'Angular signals and projection',
    description:
      'Bind an Angular signal to a standalone wrapper and project supporting content.',
    expectedBehavior:
      'Clicking Create item updates the Angular signal and the title when binding is enabled.',
    controls: [check('binding', 'Bind title to the signal', true)],
    async render(target, { binding }) {
      await Promise.all([
        import('@angular/compiler'),
        import('@warlockcode/warui/components/empty-state/war-empty-state'),
      ]);
      const [{ WarEmptyState }, { Component, signal }, { createApplication }] =
        await Promise.all([
          import('@warlockcode/warui-angular'),
          import('@angular/core'),
          import('@angular/platform-browser'),
        ]);
      class Demo {
        readonly title = signal('Ready to create');
        readonly bindTitle = binding === true;
      }
      Component({
        selector: 'empty-state-angular-demo',
        standalone: true,
        imports: [WarEmptyState],
        template: `
        <war-empty-state-angular type="first-use" [title]="bindTitle ? title() : undefined"
          (action)="title.set($event.detail.action)">
          <p slot="body">Projected by the Angular host.</p>
        </war-empty-state-angular>
        <output aria-label="Angular state">{{ title() }}</output>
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
import { WarEmptyState } from '@warlockcode/warui-angular';

@Component({
  selector: 'empty-state-example',
  imports: [WarEmptyState],
  template: \`
    <war-empty-state-angular type="first-use" [title]="title()"
      (action)="title.set($event.detail.action)">
      <p slot="body">Projected text</p>
    </war-empty-state-angular>
    <output>{{ title() }}</output>
  \`,
})
export class Example {
  readonly title = signal('Ready to create');
}`,
  },
);
