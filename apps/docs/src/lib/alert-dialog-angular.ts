// Imports the built Angular package, so the fast docs tests do not load it.
import { alertDialogExample } from './alert-dialog-example.js';
import { cleanupOnRemoval } from './empty-state-framework-example.js';
import type { Example } from './examples.js';

const entry = '@warlockcode/warui/components/alert-dialog/war-alert-dialog';

async function angular() {
  await import('@warlockcode/warui/components/alert-dialog/war-alert-dialog');
  await import('@angular/compiler');
  const [wrappers, core, browser] = await Promise.all([
    import('@warlockcode/warui-angular'),
    import('@angular/core'),
    import('@angular/platform-browser'),
  ]);
  return { wrappers, core, createApplication: browser.createApplication };
}

async function bootstrap(
  target: HTMLElement,
  selector: string,
  type: new () => unknown,
  core: typeof import('@angular/core'),
  createApplication: (typeof import('@angular/platform-browser'))['createApplication'],
) {
  const host = target.ownerDocument.createElement(selector);
  target.replaceChildren(host);
  const app = await createApplication({
    providers: [core.provideZonelessChangeDetection()],
  });
  app.bootstrap(type, host);
  cleanupOnRemoval(target, () => app.destroy());
}

export const f04: Example = {
  ...alertDialogExample({
    featureId: 'ALERT-A07-F04',
    title: 'Angular signals and [(open)]',
    description:
      'A standalone wrapper bound two ways to a signal in a zoneless OnPush app.',
    expectedBehavior:
      'Escape or Cancel sets the Angular signal back to false on its own.',
    sources: {
      angular: `import '${entry}';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { WarAlertDialog } from '@warlockcode/warui-angular';

@Component({
  selector: 'example-root',
  imports: [WarAlertDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: \`<button type="button" (click)="open.set(true)">Revoke token</button>
    <war-alert-dialog-angular heading="Revoke the token?" [(open)]="open"
      (confirm)="revoke()" />\`,
})
export class Example {
  readonly open = signal(false);
  revoke() {}
}`,
    },
  }),
  async render(target) {
    const { wrappers, core, createApplication } = await angular();
    class Demo {
      readonly open = core.signal(false);
    }
    core.Component({
      selector: 'alert-dialog-angular-demo',
      standalone: true,
      imports: [wrappers.WarAlertDialog],
      changeDetection: core.ChangeDetectionStrategy.OnPush,
      template: `<button type="button" (click)="open.set(true)">Revoke token</button>
        <war-alert-dialog-angular heading="Revoke the token?" [open]="open()" (openChange)="open.set($event)" />
        <output aria-label="Angular state">open {{ open() }}</output>`,
    })(Demo);
    await bootstrap(
      target,
      'alert-dialog-angular-demo',
      Demo,
      core,
      createApplication,
    );
  },
};

export const f05: Example = {
  ...alertDialogExample({
    featureId: 'ALERT-A07-F05',
    title: 'Angular trigger and lazy content directives',
    description:
      'warAlertDialogTrigger opens a shared dialog from any row; warAlertDialogContent is created only while it is open.',
    expectedBehavior:
      'Open from the second row and press Escape: focus returns to that button.',
    sources: {
      angular: `import '${entry}';
import { Component } from '@angular/core';
import {
  WarAlertDialog,
  WarAlertDialogContentDirective,
  WarAlertDialogTriggerDirective,
} from '@warlockcode/warui-angular';

@Component({
  selector: 'example-root',
  imports: [WarAlertDialog, WarAlertDialogContentDirective, WarAlertDialogTriggerDirective],
  template: \`@for (user of users; track user) {
      <button type="button" [warAlertDialogTrigger]="dialog" [warAlertDialogData]="user">
        Delete {{ user }}
      </button>
    }
    <war-alert-dialog-angular #dialog heading="Delete the user?">
      <p *warAlertDialogContent="let user">{{ user }} loses access.</p>
    </war-alert-dialog-angular>\`,
})
export class Example {
  readonly users = ['Ana', 'Ben', 'Cruz'];
}`,
    },
  }),
  async render(target) {
    const { wrappers, core, createApplication } = await angular();
    class Demo {
      readonly users = ['Ana', 'Ben', 'Cruz'];
    }
    core.Component({
      selector: 'alert-dialog-directives-demo',
      standalone: true,
      imports: [
        wrappers.WarAlertDialog,
        wrappers.WarAlertDialogContentDirective,
        wrappers.WarAlertDialogTriggerDirective,
      ],
      template: `@for (user of users; track user) {
          <button type="button" [warAlertDialogTrigger]="dialog" [warAlertDialogData]="user">Delete {{ user }}</button>
        }
        <war-alert-dialog-angular #dialog heading="Delete the user?">
          <p *warAlertDialogContent="let user">{{ user }} loses access.</p>
        </war-alert-dialog-angular>`,
    })(Demo);
    await bootstrap(
      target,
      'alert-dialog-directives-demo',
      Demo,
      core,
      createApplication,
    );
  },
};
