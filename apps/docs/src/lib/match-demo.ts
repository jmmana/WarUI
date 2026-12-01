import {
  OptionModel,
  SearchEngine,
  type SearchEngineConfig,
} from '@warlockcode/warui-core';
import type { Framework } from './examples.js';

/** Renders the hits of the core search engine as a list with an announced result summary. */
export function renderMatchDemo(
  target: HTMLElement,
  items: readonly string[],
  config: SearchEngineConfig<string>,
  query: string,
  emptyText = 'No commands match.',
): void {
  const engine = new SearchEngine(new OptionModel<string>(items), config);
  const { hits } = engine.search(query);

  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.textContent =
    hits.length === 0
      ? emptyText
      : `${hits.length} result${hits.length === 1 ? '' : 's'}`;

  const list = document.createElement('ul');
  list.setAttribute('aria-label', 'Results');
  for (const hit of hits) {
    const li = document.createElement('li');
    const text = hit.option.label;
    let position = 0;
    for (const [start, end] of [...hit.ranges].sort((a, b) => a[0] - b[0])) {
      if (start < position) continue;
      if (start > position) {
        li.append(document.createTextNode(text.slice(position, start)));
      }
      const mark = document.createElement('mark');
      mark.textContent = text.slice(start, end);
      // Highlighting must not rely on colour alone.
      mark.style.textDecoration = 'underline';
      mark.style.fontWeight = '700';
      li.append(mark);
      position = end;
    }
    li.append(document.createTextNode(text.slice(position)));
    list.append(li);
  }
  target.replaceChildren(status, list);
}

/** Source tabs that show the core engine call; framework wrappers are generated later. */
export function coreSources(
  items: string,
  config: string,
): Record<Framework, string> {
  const setup = `import { OptionModel, SearchEngine } from '@warlockcode/warui-core';

const items = ${items};
const engine = new SearchEngine(new OptionModel(items), ${config});`;
  return {
    html: `${setup}
const hits = engine.search(query).hits;`,
    react: `${setup}

function Results({ query }: { query: string }) {
  const hits = useMemo(() => engine.search(query).hits, [query]);
  return <ul>{hits.map((h) => <li key={h.option.id}>{h.option.label}</li>)}</ul>;
}`,
    angular: `${setup}

readonly hits = computed(() => engine.search(this.query()).hits);`,
    vue: `${setup}

const hits = computed(() => engine.search(query.value).hits);`,
    blazor: `// The search engine is part of the TypeScript core.
// The WarUI.Blazor wrapper does not expose it yet.`,
  };
}