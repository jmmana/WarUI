import type { Example } from '../../lib/examples';
import {
  comboboxAttributes,
  detectPrefix,
  LiveAnnouncer,
  type Announcement,
} from '../../../../../packages/core/src/command-palette/query-input.js';

const COMMANDS = [
  'Git: Commit',
  'Git: Push',
  'Git: Pull',
  'Git: Fetch',
  'Git: Checkout',
  'Git: Branch',
  'Git: Merge',
  'Git: Rebase',
  'Git: Stash',
  'Git: Tag',
  'Git: Clone',
  'Git: Init',
  'Open File',
  'Open Settings',
  'Toggle Terminal',
  'Format Document',
  'Reload Window',
  'Close Editor',
];

const MODES: Readonly<Record<string, string>> = {
  '>': 'Commands',
  '@': 'Symbols',
  '#': 'Tags',
  ':': 'Go to line',
};

const cleanups = new WeakMap<HTMLElement, () => void>();

const example: Example = {
  featureId: 'COMM-A03-F23',
  title: 'Input ARIA combobox wiring and live announcements',
  description:
    'The input is a combobox that controls the results listbox, and a polite live region announces counts, mode changes and loading.',
  expectedBehavior:
    'The log shows one count announcement after each settled search, plus mode and loading messages. Arrowing through items updates aria-activedescendant while focus stays in the input.',
  status: 'experimental',
  api: [
    {
      kind: 'property',
      name: 'ariaLabel',
      type: 'string',
      description: 'Accessible name of the input.',
    },
    {
      kind: 'property',
      name: 'ariaLabelledBy',
      type: 'string',
      description: 'ID of the element that names the input.',
    },
    {
      kind: 'property',
      name: 'announce',
      type: 'boolean',
      description: 'Turn live announcements on or off. Default true.',
    },
    {
      kind: 'property',
      name: 'getAnnouncement',
      type: '(announcement: Announcement, defaultText: string) => string | null | undefined',
      description: 'Localizes or overrides the message. Return an empty string to skip.',
    },
    {
      kind: 'property',
      name: 'announcementDelayMs',
      type: 'number',
      description: 'Quiet time before announcing. Default 300.',
    },
  ],
  controls: [
    {
      name: 'ariaLabel',
      label: 'ariaLabel',
      type: 'text',
      default: 'Command palette',
    },
    {
      name: 'customFormatter',
      label: 'Custom announcement formatter',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'announcementDelayMs',
      label: 'announcementDelayMs',
      type: 'number',
      default: 300,
      min: 0,
      max: 2000,
    },
  ],
  sources: {
    html: `<input id="query" />
<ul id="results" role="listbox"></ul>
<div id="status" role="status" aria-live="polite"></div>
<script type="module">
  import { comboboxAttributes, LiveAnnouncer } from '@warlockcode/warui-core';
  const input = document.querySelector('#query');
  const status = document.querySelector('#status');
  const announcer = new LiveAnnouncer({
    announcementDelayMs: 300,
    onAnnounce: (text) => (status.textContent = text),
  });
  for (const [name, value] of Object.entries(
    comboboxAttributes({ listboxId: 'results', expanded: true, ariaLabel: 'Command palette' }),
  )) input.setAttribute(name, value);
  announcer.queue({ type: 'results', count: 12 });
</script>`,
    react: `import { comboboxAttributes } from '@warlockcode/warui-core';

export function QueryInput({ activeId }: { activeId?: string }) {
  const aria = comboboxAttributes({
    listboxId: 'results',
    expanded: true,
    activeDescendantId: activeId,
    ariaLabel: 'Command palette',
  });
  return <input {...aria} />;
}`,
    angular: `import { Component, Input } from '@angular/core';
import { comboboxAttributes } from '@warlockcode/warui-core';

@Component({
  selector: 'app-query-input',
  template: '<input role="combobox" [attr.aria-expanded]="aria[\\'aria-expanded\\']" [attr.aria-controls]="aria[\\'aria-controls\\']" aria-autocomplete="list" [attr.aria-activedescendant]="aria[\\'aria-activedescendant\\']" />',
})
export class QueryInputComponent {
  @Input() activeId?: string;
  get aria() {
    return comboboxAttributes({ listboxId: 'results', expanded: true, activeDescendantId: this.activeId });
  }
}`,
    vue: `<script setup lang="ts">
import { computed } from 'vue';
import { comboboxAttributes } from '@warlockcode/warui-core';

const props = defineProps<{ activeId?: string }>();
const aria = computed(() =>
  comboboxAttributes({ listboxId: 'results', expanded: true, activeDescendantId: props.activeId }),
);
</script>

<template>
  <input v-bind="aria" />
</template>`,
    blazor: `@* Not available yet: the WarUI.Blazor wrapper does not expose the query input. *@
@* The framework-free helpers are comboboxAttributes and LiveAnnouncer in @warlockcode/warui-core. *@`,
  },
  render(target, values) {
    cleanups.get(target)?.();

    const ariaLabel = String(values.ariaLabel ?? '') || 'Command palette';
    const custom = values.customFormatter === true;
    const delay = Number(values.announcementDelayMs);
    const doc = target.ownerDocument;
    const listboxId = 'comm-a03-f23-listbox';

    const make = <K extends keyof HTMLElementTagNameMap>(
      tag: K,
      text = '',
    ): HTMLElementTagNameMap[K] => {
      const element = doc.createElement(tag);
      element.textContent = text;
      return element;
    };

    const input = make('input');
    input.type = 'text';
    input.style.inlineSize = '100%';
    input.style.boxSizing = 'border-box';
    const list = make('ul');
    list.id = listboxId;
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', 'Results');
    list.style.margin = '0';
    list.style.padding = '0';
    list.style.listStyle = 'none';
    list.style.maxBlockSize = '12rem';
    list.style.overflowY = 'auto';

    const status = make('div');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    Object.assign(status.style, {
      position: 'absolute',
      inlineSize: '1px',
      blockSize: '1px',
      overflow: 'hidden',
      clipPath: 'inset(50%)',
    });

    const log = make('ol');
    log.setAttribute('aria-hidden', 'true');
    log.style.fontSize = '0.85em';
    const logTitle = make('strong', 'Announcement log');
    logTitle.setAttribute('aria-hidden', 'true');

    const announcer = new LiveAnnouncer({
      announcementDelayMs: Number.isFinite(delay) ? delay : 300,
      onAnnounce: (text) => {
        status.textContent = text;
        log.append(make('li', text));
      },
      getAnnouncement: custom
        ? (announcement: Announcement) =>
            announcement.type === 'results'
              ? `Found ${announcement.count} ${announcement.count === 1 ? 'command' : 'commands'}`
              : undefined
        : undefined,
    });

    let items = [...COMMANDS];
    let active = 0;
    let mode: string | undefined;
    let loadTimer: ReturnType<typeof setTimeout> | undefined;

    const applyAria = (): void => {
      input.removeAttribute('aria-activedescendant');
      const attributes = comboboxAttributes({
        listboxId,
        expanded: true,
        activeDescendantId: items.length > 0 ? `${listboxId}-opt-${active}` : undefined,
        ariaLabel,
      });
      for (const [name, value] of Object.entries(attributes)) {
        input.setAttribute(name, value);
      }
    };

    const renderList = (): void => {
      list.replaceChildren(
        ...items.map((text, index) => {
          const option = make('li', text);
          option.id = `${listboxId}-opt-${index}`;
          option.setAttribute('role', 'option');
          option.setAttribute('aria-selected', String(index === active));
          option.style.padding = '0.25rem 0.5rem';
          if (index === active) {
            option.style.background = 'var(--war-color-primary, #2563eb)';
            option.style.color = 'var(--war-color-on-primary, #fff)';
          }
          return option;
        }),
      );
      applyAria();
    };

    input.addEventListener('input', () => {
      const raw = input.value;
      const prefix = detectPrefix(raw, Object.keys(MODES));
      const nextMode = prefix ? MODES[prefix] : undefined;
      if (nextMode !== mode) {
        mode = nextMode;
        announcer.queue({ type: 'mode', mode: nextMode ?? null });
      }
      const needle = (prefix ? raw.slice(prefix.length) : raw)
        .trim()
        .toLowerCase();
      announcer.queue({ type: 'loading', loading: true });
      if (loadTimer !== undefined) clearTimeout(loadTimer);
      loadTimer = setTimeout(() => {
        items = COMMANDS.filter((c) => c.toLowerCase().includes(needle));
        active = 0;
        renderList();
        announcer.queue({ type: 'results', count: items.length });
      }, 250);
    });

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        // Closing the palette cancels any pending announcement.
        announcer.cancel();
        if (loadTimer !== undefined) clearTimeout(loadTimer);
        return;
      }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      if (items.length === 0) return;
      active =
        (active + (event.key === 'ArrowDown' ? 1 : items.length - 1)) %
        items.length;
      renderList();
      doc
        .getElementById(`${listboxId}-opt-${active}`)
        ?.scrollIntoView?.({ block: 'nearest' });
    });

    cleanups.set(target, () => {
      announcer.cancel();
      if (loadTimer !== undefined) clearTimeout(loadTimer);
    });

    renderList();
    const hint = make(
      'small',
      'Type to search. Prefixes: > @ # :. Arrow keys move the highlight; Escape cancels pending announcements.',
    );
    target.replaceChildren(input, list, status, hint, make('br'), logTitle, log);
  },
};

export default example;