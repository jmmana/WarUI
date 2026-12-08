import { defineElementExample } from './element-example.js';
import type { Control, Framework } from './examples.js';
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

export type ModalDemoValue = string | boolean | number;

export interface ModalDemoContext {
  modal: WarModal;
  doc: Document;
  /** Writes the visible status line. */
  say: (text: string) => void;
  /** Adds a button next to the opener. */
  button: (label: string, action: () => void) => HTMLButtonElement;
}

export interface ModalDemo {
  title: string;
  behavior: string;
  content?: string;
  props?: Partial<WarModal>;
  setup?: (context: ModalDemoContext) => void;
  control?: [Control, (modal: WarModal, value: ModalDemoValue) => void];
  /** Framework-specific source overrides. */
  sources?: Partial<Record<Framework, string>>;
}

export const modalActions =
  '<button type="button" slot="footer" data-war-close="cancel">Cancel</button><button type="button" slot="footer" data-war-close="ok">Confirm</button>';

/** Builds the lookup of one feature area from its demo table. */
export function modalArea(demos: Record<string, ModalDemo>) {
  const ids = Object.keys(demos);
  const build = (featureId: string) => {
    const demo = demos[featureId];
    if (!demo) throw new Error(`Unknown modal feature ${featureId}`);
    return example(
      {
        featureId,
        title: demo.title,
        description: demo.behavior,
        expectedBehavior: demo.behavior,
        controls: demo.control ? [demo.control[0]] : [],
        render(target, values) {
          const doc = target.ownerDocument;
          const bar = doc.createElement('div');
          const status = doc.createElement('output');
          status.textContent = 'Closed.';
          const modal = doc.createElement('war-modal') as WarModal;
          modal.innerHTML = demo.content ?? '<p>Dialog content</p>';
          Object.assign(modal, { heading: demo.title }, demo.props);
          const button = (label: string, action: () => void) => {
            const element = doc.createElement('button');
            element.type = 'button';
            element.textContent = label;
            element.addEventListener('click', action);
            bar.append(element);
            return element;
          };
          button('Open dialog', () => modal.show());
          const say = (text: string) => {
            status.textContent = text;
          };
          modal.addEventListener('war-open-change', (event) => {
            const { open, reason, returnValue } = (event as CustomEvent).detail;
            if (modal.controlled) modal.open = open;
            say(
              open
                ? 'Open.'
                : `Closed by ${reason}${returnValue ? ` (${returnValue})` : ''}.`,
            );
          });
          demo.setup?.({ modal, doc, say, button });
          if (demo.control)
            demo.control[1](modal, values[demo.control[0].name]!);
          target.replaceChildren(bar, status, modal);
        },
      },
      (frame) =>
        demo.sources?.[frame] ??
        source(frame, '', [
          ['heading', demo.title],
          ['open', true],
        ]),
    );
  };
  return { ids, build };
}
