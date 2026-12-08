import { choice, check, defineElementExample } from './element-example.js';
import type { Control } from './examples.js';
import type { WarModal } from '@warlockcode/warui';

const { source, example } = defineElementExample({
  tag: 'war-modal',
  names: {
    html: 'war-modal',
    react: 'WarModal',
    angular: 'war-modal-angular',
    vue: 'WarModal',
    blazor: 'WarModal',
  },
});

type Value = string | boolean | number;
interface Spec {
  title: string;
  behavior: string;
  content?: string;
  props?: Partial<WarModal>;
  control?: [Control, (modal: WarModal, value: Value) => void];
}

const actions =
  '<war-button slot="footer" data-war-close="cancel">Cancel</war-button><war-button slot="footer" data-war-close="ok">Confirm</war-button>';
const form =
  '<form method="dialog"><label>Name <input name="name" required /></label> <war-button type="submit" value="save">Save</war-button></form>';

const specs: Record<string, Spec> = {
  'MODA-A01-F01': {
    title: 'Open and close control',
    behavior: 'The button opens the dialog and the status reports each change.',
  },
  'MODA-A01-F02': {
    title: 'Backdrop and dimming',
    behavior: 'The page behind the dialog is dimmed.',
  },
  'MODA-A01-F03': {
    title: 'Dismiss rules',
    behavior: 'Escape and backdrop clicks close the dialog unless disabled.',
    control: [
      check('locked', 'Block Escape and backdrop'),
      (modal, value) => {
        modal.noEscape = value === true;
        modal.noBackdropClose = value === true;
      },
    ],
  },
  'MODA-A01-F04': {
    title: 'Scroll locking',
    behavior: 'The page does not scroll while the dialog is open.',
    content: '<p>The page behind is locked.</p>',
  },
  'MODA-A01-F09': {
    title: 'Return focus and restore state',
    behavior: 'Closing returns focus to the button that opened the dialog.',
  },
  'MODA-A02-F01': {
    title: 'Preset and custom sizes',
    behavior: 'The dialog width follows the selected preset.',
    control: [
      choice('size', 'Size', 'md', ['sm', 'md', 'lg', 'xl', 'full']),
      (modal, value) => {
        modal.size = value as WarModal['size'];
      },
    ],
  },
  'MODA-A02-F05': {
    title: 'Header, body and footer regions',
    behavior: 'Header and footer stay in place while the body scrolls.',
    content: `<p slot="header">Extra header content</p><p>Body content</p>${actions}`,
  },
  'MODA-A02-F06': {
    title: 'Responsive adaptation',
    behavior: 'On narrow screens the dialog docks to the bottom edge.',
    content: `<p>Narrow the window.</p>${actions}`,
  },
  'MODA-A03-F04': {
    title: 'Form dialogs',
    behavior: 'A valid dialog form closes and reports the submitter value.',
    content: form,
  },
  'MODA-A06-F01': {
    title: 'Title, subtitle and close button',
    behavior: 'The close button dismisses the dialog.',
    props: { subtitle: 'A short explanation' },
  },
  'MODA-A06-F03': {
    title: 'Footer button layouts',
    behavior: 'Footer buttons follow the selected layout.',
    content: `<p>Choose a layout.</p>${actions}`,
    control: [
      choice('layout', 'Layout', 'end', ['end', 'start', 'between', 'stacked']),
      (modal, value) => {
        modal.footerLayout = value as WarModal['footerLayout'];
      },
    ],
  },
  'MODA-A04-F01': {
    title: 'Focus trap',
    behavior: 'Tab and Shift+Tab stay inside the dialog.',
    content: `<input aria-label="First" /> <input aria-label="Second" />${actions}`,
  },
  'MODA-A04-F02': {
    title: 'Initial focus target',
    behavior: 'The second field receives focus on open.',
    content:
      '<input aria-label="First" /> <input id="second" aria-label="Second" />',
    props: { initialFocus: '#second' },
  },
  'MODA-A04-F07': {
    title: 'Inert background',
    behavior: 'Content behind the dialog cannot be clicked or focused.',
  },
  'MODA-A04-F09': {
    title: 'Roles and labelling presets',
    behavior: 'The dialog is announced with the chosen role and its title.',
    content: `<p>This cannot be undone.</p>${actions}`,
    control: [
      choice('kind', 'Role', 'dialog', ['dialog', 'alertdialog']),
      (modal, value) => {
        modal.kind = value as WarModal['kind'];
      },
    ],
  },
  'MODA-A08-F02': {
    title: 'Light, dark and auto themes',
    behavior: 'The dialog uses the selected theme.',
    control: [
      choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark']),
      (modal, value) => {
        modal.theme = value as WarModal['theme'];
      },
    ],
  },
  'MODA-A08-F05': {
    title: 'Exposed parts',
    behavior: 'A page style restyles the title through ::part(title).',
    content:
      '<style>war-modal::part(title) { text-transform: uppercase; }</style><p>Styled parts.</p>',
  },
  'MODA-A10-F02': {
    title: 'React integration',
    behavior: 'The host owns the open state, as a React component does.',
    props: { controlled: true },
  },
};

export const modalFeatureIds = Object.keys(specs);

export function modalExample(featureId: string) {
  const spec = specs[featureId];
  if (!spec) throw new Error(`Unknown modal feature ${featureId}`);
  const react = featureId === 'MODA-A10-F02';
  return example(
    {
      featureId,
      title: spec.title,
      description: spec.behavior,
      expectedBehavior: spec.behavior,
      controls: spec.control ? [spec.control[0]] : [],
      render(target, values) {
        const doc = target.ownerDocument;
        const button = doc.createElement('war-button');
        button.type = 'button';
        button.textContent = 'Open dialog';
        const status = doc.createElement('output');
        status.textContent = 'Closed.';
        const modal = doc.createElement('war-modal') as WarModal;
        modal.innerHTML = spec.content ?? '<p>Dialog content</p>';
        Object.assign(modal, { heading: spec.title }, spec.props);
        if (spec.control) spec.control[1](modal, values[spec.control[0].name]!);
        button.addEventListener('click', () => modal.show());
        modal.addEventListener('war-open-change', (event) => {
          const { open, reason, returnValue } = (event as CustomEvent).detail;
          if (modal.controlled) modal.open = open;
          status.textContent = open
            ? 'Open.'
            : `Closed by ${reason}${returnValue ? ` (${returnValue})` : ''}.`;
        });
        target.replaceChildren(button, status, modal);
      },
    },
    (frame) =>
      react && frame === 'react'
        ? '<WarModal controlled open={open} onOpenChange={(e) => setOpen(e.detail.open)} heading="Edit" />'
        : source(frame, '', [
            ['heading', spec.title],
            ['open', true],
          ]),
  );
}
