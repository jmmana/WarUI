import type { Example } from '../../lib/examples';
import {
  applyPaste,
  isAtLimit,
  LiveAnnouncer,
  truncateGraphemes,
} from '../../../../../packages/core/src/command-palette/query-input.js';
import { graphemeLength } from '../../../../../packages/core/src/listbox/text-normalizer.js';

const SAMPLE = [
  'TypeError: Cannot read properties of undefined (reading id)',
  '    at renderRow (list.js:42:13)',
  '    at renderList (list.js:77:9)\u0007',
  '\tat Object.render (app.js:120:5)',
  '    at dispatch (store.js:18:22)',
  '    at onClick (button.js:9:3)',
  '    at HTMLElement.handler (events.js:210:14)',
  '    at processTicksAndRejections (node:internal/process/task_queues:95:5)',
].join('\n');

const firstWord = (text: string): string => text.trim().split(/\s+/)[0] ?? '';

const example: Example = {
  featureId: 'COMM-A03-F22',
  title: 'Max length and paste sanitization',
  description:
    'The query input caps its length in graphemes and turns pasted multi-line text into one clean line.',
  expectedBehavior:
    'Pasting the sample produces one line with no control characters, truncated at maxLength. The counter turns to a warning at the limit and a polite message is announced once.',
  status: 'experimental',
  api: [
    {
      kind: 'property',
      name: 'maxLength',
      type: 'number',
      description: 'Maximum query length, measured in graphemes.',
    },
    {
      kind: 'property',
      name: 'sanitizePaste',
      type: 'boolean',
      description:
        'Replace newlines and tabs with a space and strip C0 and C1 control characters. Default true.',
    },
    {
      kind: 'property',
      name: 'onPaste',
      type: '(text: string, context: PasteContext) => string | void',
      description:
        'Transforms pasted text after sanitization. Return a string to replace it.',
    },
    {
      kind: 'event',
      name: 'onQueryChange',
      type: '{ query: string; reason: "paste" }',
      description: 'Reports the reason paste for pasted text.',
    },
  ],
  controls: [
    {
      name: 'maxLength',
      label: 'maxLength',
      type: 'number',
      default: 200,
      min: 1,
      max: 500,
    },
    {
      name: 'sanitizePaste',
      label: 'sanitizePaste',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'customHook',
      label: 'Custom hook (extract first word)',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: {
    html: `<input id="query" aria-label="Search query" />
<script type="module">
  import { applyPaste } from '@warlockcode/warui-core';
  const input = document.querySelector('#query');
  input.addEventListener('paste', (event) => {
    event.preventDefault();
    const result = applyPaste({
      query: input.value,
      selectionStart: input.selectionStart,
      selectionEnd: input.selectionEnd,
      pasted: event.clipboardData.getData('text'),
      maxLength: 200,
    });
    input.value = result.query;
    input.setSelectionRange(result.caret, result.caret);
  });
</script>`,
    react: `import { useState } from 'react';
import { applyPaste } from '@warlockcode/warui-core';

export function QueryInput() {
  const [query, setQuery] = useState('');
  return (
    <input
      aria-label="Search query"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      onPaste={(e) => {
        e.preventDefault();
        const { selectionStart, selectionEnd } = e.currentTarget;
        setQuery(
          applyPaste({
            query,
            selectionStart,
            selectionEnd,
            pasted: e.clipboardData.getData('text'),
            maxLength: 200,
          }).query,
        );
      }}
    />
  );
}`,
    angular: `import { Component } from '@angular/core';
import { applyPaste } from '@warlockcode/warui-core';

@Component({
  selector: 'app-query-input',
  template: '<input aria-label="Search query" [value]="query" (paste)="onPaste($event)" />',
})
export class QueryInputComponent {
  query = '';
  onPaste(event: ClipboardEvent) {
    event.preventDefault();
    const input = event.target as HTMLInputElement;
    this.query = applyPaste({
      query: this.query,
      selectionStart: input.selectionStart ?? undefined,
      selectionEnd: input.selectionEnd ?? undefined,
      pasted: event.clipboardData?.getData('text') ?? '',
      maxLength: 200,
    }).query;
  }
}`,
    vue: `<script setup lang="ts">
import { ref } from 'vue';
import { applyPaste } from '@warlockcode/warui-core';

const query = ref('');
function onPaste(event: ClipboardEvent) {
  event.preventDefault();
  const input = event.target as HTMLInputElement;
  query.value = applyPaste({
    query: query.value,
    selectionStart: input.selectionStart ?? undefined,
    selectionEnd: input.selectionEnd ?? undefined,
    pasted: event.clipboardData?.getData('text') ?? '',
    maxLength: 200,
  }).query;
}
</script>

<template>
  <input aria-label="Search query" :value="query" @paste="onPaste" />
</template>`,
    blazor: `@* Not available yet: the WarUI.Blazor wrapper does not expose the query input. *@
@* The framework-free helper is applyPaste in @warlockcode/warui-core. *@`,
  },
  render(target, values) {
    const maxLength = Math.max(1, Math.floor(Number(values.maxLength) || 200));
    const sanitize = values.sanitizePaste !== false;
    const useHook = values.customHook === true;
    const doc = target.ownerDocument;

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
    input.setAttribute('aria-label', 'Search query');
    input.style.inlineSize = '100%';
    input.style.boxSizing = 'border-box';

    const counter = make('small');
    counter.setAttribute('aria-hidden', 'true');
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
    const announcer = new LiveAnnouncer({
      announcementDelayMs: 150,
      onAnnounce: (text) => {
        status.textContent = text;
      },
    });

    const update = (): void => {
      counter.textContent = `${graphemeLength(input.value)} / ${maxLength}`;
      const reached = isAtLimit(input.value, maxLength);
      counter.style.color = reached ? '#b45309' : 'inherit';
      counter.style.opacity = reached ? '1' : '0.7';
      if (reached) announcer.queue({ type: 'limit', maxLength });
      else announcer.clearLimit();
    };

    input.addEventListener('paste', (event) => {
      event.preventDefault();
      const result = applyPaste({
        query: input.value,
        selectionStart: input.selectionStart ?? undefined,
        selectionEnd: input.selectionEnd ?? undefined,
        pasted: event.clipboardData?.getData('text') ?? '',
        maxLength,
        sanitizePaste: sanitize,
        onPaste: useHook ? firstWord : undefined,
      });
      input.value = result.query;
      input.setSelectionRange(result.caret, result.caret);
      update();
    });
    input.addEventListener('input', () => {
      const text = truncateGraphemes(input.value, maxLength);
      if (text !== input.value) input.value = text;
      update();
    });

    const copy = make('button', 'Copy sample multi-line text');
    copy.type = 'button';
    const note = make('small');
    note.setAttribute('aria-live', 'polite');
    copy.addEventListener('click', () => {
      const clipboard = doc.defaultView?.navigator.clipboard;
      if (!clipboard) {
        note.textContent =
          'Clipboard unavailable: select the sample below and copy it.';
        return;
      }
      clipboard.writeText(SAMPLE).then(
        () => {
          note.textContent = 'Sample copied. Paste it into the field.';
        },
        () => {
          note.textContent = 'Copy failed: select the sample below and copy it.';
        },
      );
    });

    const sample = make('pre', SAMPLE);
    sample.style.whiteSpace = 'pre-wrap';
    sample.style.fontSize = '0.8em';

    update();
    target.replaceChildren(
      input,
      counter,
      status,
      make('br'),
      copy,
      doc.createTextNode(' '),
      note,
      sample,
    );
  },
};

export default example;