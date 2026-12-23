/** The questionnaire, recommendation, rule table and preview of the guide. */
import { renderPreview } from './tree-view-grid-preview.js';
import {
  ADVICE,
  formatAnswers,
  getRule,
  parseAnswers,
  QUESTIONS,
  RULES,
  type Answers,
  type Outcome,
} from './tree-view-grid-rules.js';

/** Puts the guide in `target`; the answers live in the page address. */
export async function renderGridGuide(target: HTMLElement): Promise<void> {
  const document = target.ownerDocument;
  const view = document.defaultView!;
  let answers = parseAnswers(view.location.search);
  const advice = document.createElement('section');
  advice.setAttribute('aria-live', 'polite');
  advice.setAttribute('aria-label', 'Recommendation');
  const preview = document.createElement('figure');
  const table = renderRuleTable(document);
  let shown = 0;
  const update = async () => {
    const rule = getRule(answers);
    renderAdvice(advice, rule);
    Array.from(
      table.querySelectorAll<HTMLElement>('tbody tr'),
      (row, index) => {
        const isApplied = RULES[index] === rule;
        row.toggleAttribute('aria-current', isApplied);
        row.style.fontWeight = isApplied ? 'bold' : '';
      },
    );
    const turn = ++shown;
    const element = await renderPreview(document, rule.outcome);
    if (turn !== shown) return;
    const caption = document.createElement('figcaption');
    caption.textContent = `Preview: ${ADVICE[rule.outcome].title}`;
    element.setAttribute('aria-label', caption.textContent);
    preview.replaceChildren(caption, element);
  };
  const form = renderQuestions(document, answers, (next) => {
    answers = next;
    view.history.replaceState(
      view.history.state,
      '',
      formatAnswers(view.location.search, answers) + view.location.hash,
    );
    void update();
  });
  target.replaceChildren(form, advice, preview, table);
  await update();
}

function renderQuestions(
  document: Document,
  answers: Answers,
  change: (answers: Answers) => void,
): HTMLFormElement {
  const form = document.createElement('form');
  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('change', () =>
    change(
      Object.fromEntries(
        QUESTIONS.map(({ name }) => [
          name,
          form.querySelector<HTMLInputElement>(`[name="${name}"]:checked`)!
            .value,
        ]),
      ) as Answers,
    ),
  );
  for (const question of QUESTIONS) {
    const set = form.appendChild(document.createElement('fieldset'));
    set.appendChild(document.createElement('legend')).textContent =
      question.text;
    for (const [value, text] of question.options) {
      const label = set.appendChild(document.createElement('label'));
      const radio = label.appendChild(document.createElement('input'));
      radio.type = 'radio';
      radio.name = question.name;
      radio.value = value;
      radio.checked = answers[question.name] === value;
      label.append(` ${text} `);
    }
  }
  return form;
}

function renderAdvice(target: HTMLElement, rule: (typeof RULES)[number]): void {
  const document = target.ownerDocument;
  const { title, reasons, tradeoffs } = ADVICE[rule.outcome];
  const heading = document.createElement('h3');
  heading.textContent = title;
  const because = document.createElement('p');
  because.textContent = `Rule applied: ${rule.when}.`;
  const list = (name: string, texts: readonly string[]) => {
    const block = document.createElement('div');
    block.appendChild(document.createElement('h4')).textContent = name;
    const items = block.appendChild(document.createElement('ul'));
    for (const text of texts)
      items.appendChild(document.createElement('li')).textContent = text;
    return block;
  };
  target.replaceChildren(
    heading,
    because,
    list('Reasons', reasons),
    list('Trade-offs', tradeoffs),
    renderLinks(document, rule.outcome),
  );
}

/** Links to the documentation of the components named. */
function renderLinks(document: Document, outcome: Outcome): HTMLElement {
  const links = document.createElement('p');
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const pages = [
    ['tree-grid', 'Tree grid documentation', outcome !== 'data-grid'],
    ['grid', 'Data grid documentation', outcome !== 'tree-grid'],
  ] as const;
  for (const [component, text, isNamed] of pages) {
    if (!isNamed) continue;
    const link = links.appendChild(document.createElement('a'));
    link.href = `${base}/components/${component}/`;
    link.textContent = text;
    links.append(' ');
  }
  return links;
}

/** The rules as a table, in the order they are tried. */
function renderRuleTable(document: Document): HTMLTableElement {
  const table = document.createElement('table');
  table.createCaption().textContent =
    'Decision rules: the first one that applies wins';
  const head = table.createTHead().insertRow();
  for (const title of ['When', 'Recommendation'])
    head.appendChild(document.createElement('th')).textContent = title;
  const body = table.createTBody();
  for (const rule of RULES) {
    const row = body.insertRow();
    row.insertCell().textContent = rule.when;
    row.insertCell().textContent = ADVICE[rule.outcome].title;
  }
  return table;
}
