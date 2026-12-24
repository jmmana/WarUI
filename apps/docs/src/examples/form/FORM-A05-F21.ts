import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const sections = [
  ['Account', 'user', 'Username'],
  ['Address', 'city', 'City'],
  ['Payment', 'card', 'Card number'],
] as const;

type Kind = 'tabs' | 'accordion' | 'steps';

const getInput = (name: string, label: string) =>
  field(`a05f21-${name}`, label, name);

/** The same three sections as `<details>`, or as panels behind buttons. */
function getMarkup(kind: Kind): string {
  if (kind === 'accordion')
    return sections
      .map(
        ([title, name, label]) =>
          `<details data-war-section="${title}"><summary>${title}</summary>${getInput(name, label)}</details>`,
      )
      .join('');
  const headers = sections
    .map(
      ([title], at) =>
        `<button type="button" role="tab" id="a05f21-tab-${at}" aria-selected="${at === 0}">${kind === 'steps' ? `${at + 1}. ` : ''}${title}</button>`,
    )
    .join('');
  const panels = sections
    .map(
      ([title, name, label], at) =>
        `<div role="tabpanel" data-war-section="${title}" aria-labelledby="a05f21-tab-${at}"${at ? ' hidden' : ''}>${getInput(name, label)}</div>`,
    )
    .join('');
  return `<div role="tablist">${headers}</div>${panels}`;
}

/** A tab or step shows its panel and hides the others. */
function bindTabs(form: Element): void {
  const tabs = [...form.querySelectorAll<HTMLElement>('[role="tab"]')];
  for (const tab of tabs)
    tab.addEventListener('click', () => {
      for (const other of tabs)
        other.setAttribute('aria-selected', String(other === tab));
      for (const panel of form.querySelectorAll('[role="tabpanel"]'))
        panel.toggleAttribute(
          'hidden',
          panel.getAttribute('aria-labelledby') !== tab.id,
        );
    });
}

const example: Example = {
  featureId: 'FORM-A05-F21',
  title: 'Errors in closed sections',
  description:
    'With sectionErrorBadges, the header of each section counts its errors and says so in its name. A summary link and a failed submit open the section first. A section is a <details>, a tab panel or an element with data-war-section; revealSection opens one of your own.',
  expectedBehavior:
    'Send: the headers show their counts, and the link to Card number opens Payment and focuses the field.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'kind',
      label: 'Container type',
      type: 'select',
      default: 'tabs',
      options: ['tabs', 'accordion', 'steps'].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'badges',
      label: 'sectionErrorBadges',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'reveal',
      label: 'revealOnFocus',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    getMarkup('accordion'),
    'form.sectionErrorBadges = true;\nform.revealSection = async (section) => openMyPanel(section);',
  ),
  async render(target, values) {
    const form = await renderFormDemo(target, {
      fields: `${getMarkup((values['kind'] as Kind) ?? 'tabs')}<button type="submit">Send</button>`,
      properties: {
        errorSummary: true,
        sectionErrorBadges: values['badges'] !== false,
        revealOnFocus: values['reveal'] !== false,
        fields: Object.fromEntries(
          sections.map(([, name]) => [name, { rules: { required: true } }]),
        ),
      },
      panel: (element) => element.getErrors(),
    });
    bindTabs(form);
  },
};

export default example;
