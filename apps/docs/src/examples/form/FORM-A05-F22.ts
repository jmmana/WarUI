import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import type { WarFormErrorContext } from '@warlockcode/warui';

const fields = `${field('a05f22', 'Name', 'name')}
${field('a05f22-mail', 'Mail', 'mail', 'type="email"')}
<button type="submit">Send</button>`;

type Look = (context: WarFormErrorContext) => Node | null;

const createBox = (text: string, style: string): HTMLElement => {
  const box = document.createElement('span');
  box.style.cssText = style;
  box.textContent = text;
  return box;
};

/** Each look returns a node; only `broken` forgets the id. */
const looks: Record<string, Look | undefined> = {
  default: undefined,
  pill: ({ id, messages }) => {
    const box = createBox(
      `⚠ ${messages.join(' ')}`,
      'display:inline-block;border:2px solid currentColor;border-radius:1em;padding-inline:0.6em',
    );
    box.id = id;
    return box;
  },
  minimal: ({ id, messages }) => {
    const box = createBox(messages.join(' '), 'font-style:italic');
    box.id = id;
    return box;
  },
  broken: ({ messages }) => createBox(`Broken: ${messages.join(' ')}`, ''),
};

const example: Example = {
  featureId: 'FORM-A05-F22',
  title: 'Your own look for errors',
  description:
    'fieldErrorTemplate, summaryItemTemplate and summaryTemplate get { id, messages, severity, label, focus } and return a node or text. war-form keeps the ids, aria-describedby, links, live region and focus. Output without context.id is wrapped, with a warning in development.',
  expectedBehavior:
    'Picking a renderer changes the look only; broken still describes its field and warns in the console.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'renderer',
      label: 'Renderer',
      type: 'select',
      default: 'pill',
      options: Object.keys(looks).map((value) => ({ value, label: value })),
    },
  ],
  sources: demoSources(
    fields,
    'form.fieldErrorTemplate = ({ id, messages }) => {\n  const pill = document.createElement("span");\n  pill.id = id;\n  pill.textContent = messages.join(" ");\n  return pill;\n};',
  ),
  async render(target, values) {
    const look = looks[String(values['renderer'] ?? 'pill')];
    await renderFormDemo(target, {
      fields,
      properties: {
        errorSummary: true,
        fields: {
          name: { rules: { required: true } },
          mail: { rules: { required: true, email: true } },
        },
        ...(look && {
          fieldErrorTemplate: look,
          summaryItemTemplate: ({ label, messages }: WarFormErrorContext) =>
            createBox(`${label}: ${messages.join(' ')}`, ''),
        }),
      },
      panel: (form) => form.getErrors(),
    });
  },
};

export default example;
