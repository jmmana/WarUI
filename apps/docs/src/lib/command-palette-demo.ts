import {
  filterCommands,
  formatResultsAnnouncement,
  type CommandFilterOptions,
  type CommandItem,
} from '@warlockcode/warui-core';
import type { Framework } from './examples';

export interface CommandDemoConfig {
  label: string;
  items: readonly CommandItem[];
  /** Quick-fill buttons for the query. */
  presets: readonly string[];
  options: CommandFilterOptions;
}

const queries = new WeakMap<HTMLElement, string>();
let nextDemoId = 0;

/**
 * Renders a small command-palette demo on top of `filterCommands`: a combobox input, a listbox,
 * a "+N more" hint and a polite live region with the result count. The typed query survives
 * control changes.
 */
export function mountCommandDemo(
  target: HTMLElement,
  config: CommandDemoConfig,
): void {
  const id = `war-command-demo-${++nextDemoId}`;
  target.replaceChildren();

  const input = document.createElement('input');
  input.type = 'text';
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-label', config.label);
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', `${id}-list`);
  input.setAttribute('aria-expanded', 'false');
  input.value = queries.get(target) ?? '';

  const presets = document.createElement('div');
  for (const preset of config.presets) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `'${preset}'`;
    button.addEventListener('click', () => {
      input.value = preset;
      render(false);
      input.focus();
    });
    presets.append(button);
  }

  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  const list = document.createElement('ul');
  list.id = `${id}-list`;
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', config.label);

  const empty = document.createElement('p');
  const more = document.createElement('p');
  more.setAttribute('aria-hidden', 'true');

  const output = document.createElement('pre');
  output.setAttribute('aria-hidden', 'true');

  target.append(input, presets, status, list, empty, more, output);

  let timer: ReturnType<typeof setTimeout> | undefined;
  const announce = (text: string, force: boolean): void => {
    clearTimeout(timer);
    if (!force && status.textContent !== text) {
      status.textContent = text;
      return;
    }
    // The same text (or a fresh region) is only announced again after it was emptied.
    status.textContent = '';
    timer = setTimeout(() => {
      status.textContent = text;
    }, 50);
  };

  function render(force: boolean): void {
    queries.set(target, input.value);
    const result = filterCommands(config.items, input.value, {
      ...config.options,
      onResultsChange: (change) => {
        output.textContent = JSON.stringify({
          ids: change.ids,
          totalMatches: change.totalMatches,
          rendered: change.rendered,
        });
      },
    });
    list.replaceChildren(
      ...result.items.map((item) => {
        const row = document.createElement('li');
        row.id = `${id}-${item.id}`;
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', 'false');
        row.textContent = item.title;
        return row;
      }),
    );
    list.hidden = result.items.length === 0;
    input.setAttribute('aria-expanded', String(result.items.length > 0));
    empty.hidden = result.items.length > 0;
    empty.textContent = input.value.trim() === '' ? 'Type to search' : 'No results';
    more.hidden = result.hidden === 0;
    more.textContent = `+${result.hidden} more`;
    announce(formatResultsAnnouncement(result), force);
  }

  input.addEventListener('input', () => render(false));
  render(true);
}

/** Usage snippets for the docs. Blazor has no binding to the TypeScript core yet. */
export function commandSources(options: string): Record<Framework, string> {
  const call = `filterCommands(items, query, ${options})`;
  return {
    html: [
      "import { filterCommands } from '@warlockcode/warui-core';",
      '',
      `const result = ${call};`,
      'list.replaceChildren(...result.items.map((c) => Object.assign(document.createElement("li"), { textContent: c.title })));',
    ].join('\n'),
    react: [
      "import { useMemo } from 'react';",
      "import { filterCommands } from '@warlockcode/warui-core';",
      '',
      'export function Results({ items, query }) {',
      `  const result = useMemo(() => ${call}, [items, query]);`,
      '  return (',
      '    <ul role="listbox">',
      '      {result.items.map((c) => <li role="option" key={c.id}>{c.title}</li>)}',
      '    </ul>',
      '  );',
      '}',
    ].join('\n'),
    angular: [
      "import { Component, computed, input } from '@angular/core';",
      "import { filterCommands } from '@warlockcode/warui-core';",
      '',
      '@Component({',
      "  selector: 'app-results',",
      '  template: `<ul role="listbox"><li role="option" *ngFor="let c of result().items">{{ c.title }}</li></ul>`,',
      '})',
      'export class ResultsComponent {',
      '  items = input.required<{ id: string; title: string }[]>();',
      "  query = input('');",
      `  result = computed(() => ${call});`,
      '}',
    ].join('\n'),
    vue: [
      '<script setup lang="ts">',
      "import { computed } from 'vue';",
      "import { filterCommands } from '@warlockcode/warui-core';",
      '',
      'const props = defineProps<{ items: { id: string; title: string }[]; query: string }>();',
      `const result = computed(() => ${call.replace('items,', 'props.items,').replace('query,', 'props.query,')});`,
      '</script>',
      '',
      '<template>',
      '  <ul role="listbox">',
      '    <li v-for="c in result.items" :key="c.id" role="option">{{ c.title }}</li>',
      '  </ul>',
      '</template>',
    ].join('\n'),
    blazor: [
      '// The matching core is TypeScript. A WarUI.Blazor binding is not available yet.',
    ].join('\n'),
  };
}