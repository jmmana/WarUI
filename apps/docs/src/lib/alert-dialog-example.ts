import type { WarAlertDialog } from '@warlockcode/warui';
import { defineElementExample, type Attribute } from './element-example.js';
import type { Example } from './examples.js';

const { source, example } = defineElementExample({
  tag: 'war-alert-dialog',
  names: {
    html: 'war-alert-dialog',
    react: 'WarAlertDialog',
    angular: 'war-alert-dialog-angular',
    vue: 'WarAlertDialog',
    blazor: 'WarAlertDialog',
  },
});

interface AlertDialogDemo extends Pick<
  Example,
  'featureId' | 'title' | 'description' | 'expectedBehavior'
> {
  attributes?: readonly Attribute[];
  /** Framework sources that replace the generic ones. */
  sources?: Partial<Record<string, string>>;
  configure?: (
    dialog: WarAlertDialog,
    status: HTMLOutputElement,
    stage: HTMLElement,
  ) => void;
}

/** A trigger button, one dialog and a status line with the last close reason. */
export function alertDialogExample({
  attributes = [],
  configure,
  sources,
  ...demo
}: AlertDialogDemo): Example {
  return example(
    {
      ...demo,
      controls: [],
      render(target) {
        const doc = target.ownerDocument;
        const trigger = doc.createElement('button');
        trigger.type = 'button';
        trigger.textContent = 'Open dialog';
        const dialog = doc.createElement('war-alert-dialog');
        dialog.heading = 'Delete the project?';
        dialog.description = 'This action cannot be undone.';
        for (const [name, value] of attributes)
          dialog.setAttribute(name, value === true ? '' : value);
        const status = doc.createElement('output');
        status.setAttribute('aria-label', 'Dialog result');
        trigger.addEventListener('click', () => void dialog.show());
        dialog.addEventListener('war-open-change', (event) => {
          status.value = `Closed by ${(event as CustomEvent<{ reason: string }>).detail.reason}`;
        });
        const stage = doc.createElement('div');
        configure?.(dialog, status, stage);
        target.append(trigger, dialog, status, stage);
      },
    },
    (frame) =>
      sources?.[frame] ??
      source(frame, '', [['heading', 'Delete the project?'], ...attributes]),
  );
}
