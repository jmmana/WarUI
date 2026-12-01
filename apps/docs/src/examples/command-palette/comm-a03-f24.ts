import type { Example } from '../../lib/examples';
import {
  detectPrefix,
  physicalSide,
  resolveQueryDirections,
  type DirectionSetting,
} from '../../../../../packages/core/src/command-palette/query-input.js';

const PREFIXES = ['>', '@', '#', ':'];
const SAMPLE = '> ادفع التغييرات إلى git push الآن';

const example: Example = {
  featureId: 'COMM-A03-F24',
  title: 'RTL and bidirectional query input',
  description:
    'The query input mirrors its adornments and chips under right-to-left layouts and resolves the text direction of mixed queries.',
  expectedBehavior:
    'The layout mirrors. Prefix detection for the mode characters still applies at logical position 0. Mixed text renders in the correct visual order.',
  status: 'experimental',
  api: [
    {
      kind: 'property',
      name: 'dir',
      type: '"ltr" | "rtl" | "auto"',
      description:
        'Layout direction of the input, its adornments and chips. auto follows the placeholder.',
    },
    {
      kind: 'property',
      name: 'inputDir',
      type: '"ltr" | "rtl" | "auto"',
      description:
        'Text direction of the query. auto follows the first strong character of the query.',
    },
  ],
  controls: [
    {
      name: 'dir',
      label: 'Direction',
      type: 'select',
      default: 'rtl',
      options: [
        { value: 'ltr', label: 'ltr' },
        { value: 'rtl', label: 'rtl' },
        { value: 'auto', label: 'auto' },
      ],
    },
  ],
  sources: {
    html: `<div id="field" dir="rtl" lang="ar">
  <span aria-hidden="true">&#128269;</span>
  <input id="query" placeholder="ابحث عن أمر…" />
</div>
<script type="module">
  import { resolveQueryDirections } from '@warlockcode/warui-core';
  const input = document.querySelector('#query');
  input.addEventListener('input', () => {
    input.dir = resolveQueryDirections({ dir: 'rtl', inputDir: 'auto', query: input.value }).inputDir;
  });
</script>`,
    react: `import { useState } from 'react';
import { resolveQueryDirections } from '@warlockcode/warui-core';

export function QueryInput() {
  const [query, setQuery] = useState('');
  const { dir, inputDir } = resolveQueryDirections({ dir: 'rtl', inputDir: 'auto', query });
  return (
    <div dir={dir}>
      <input dir={inputDir} value={query} onChange={(e) => setQuery(e.target.value)} />
    </div>
  );
}`,
    angular: `import { Component } from '@angular/core';
import { resolveQueryDirections } from '@warlockcode/warui-core';

@Component({
  selector: 'app-query-input',
  template: '<div [attr.dir]="dirs.dir"><input [attr.dir]="dirs.inputDir" [value]="query" (input)="query = $any($event.target).value" /></div>',
})
export class QueryInputComponent {
  query = '';
  get dirs() {
    return resolveQueryDirections({ dir: 'rtl', inputDir: 'auto', query: this.query });
  }
}`,
    vue: `<script setup lang="ts">
import { computed, ref } from 'vue';
import { resolveQueryDirections } from '@warlockcode/warui-core';

const query = ref('');
const dirs = computed(() =>
  resolveQueryDirections({ dir: 'rtl', inputDir: 'auto', query: query.value }),
);
</script>

<template>
  <div :dir="dirs.dir"><input :dir="dirs.inputDir" v-model="query" /></div>
</template>`,
    blazor: `@* Not available yet: the WarUI.Blazor wrapper does not expose the query input. *@
@* The framework-free helper is resolveQueryDirections in @warlockcode/warui-core. *@`,
  },
  render(target, values) {
    const setting: DirectionSetting =
      values.dir === 'ltr' || values.dir === 'auto' ? values.dir : 'rtl';
    const doc = target.ownerDocument;

    const make = <K extends keyof HTMLElementTagNameMap>(
      tag: K,
      text = '',
    ): HTMLElementTagNameMap[K] => {
      const element = doc.createElement(tag);
      element.textContent = text;
      return element;
    };

    const field = make('div');
    Object.assign(field.style, {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      border: '1px solid currentColor',
      borderRadius: '0.5rem',
      padding: '0.25rem 0.5rem',
    });
    const adornment = make('span', '\u{1F50D}');
    adornment.setAttribute('aria-hidden', 'true');
    const chip = make('span');
    Object.assign(chip.style, {
      border: '1px solid currentColor',
      borderRadius: '999px',
      padding: '0 0.5rem',
      fontSize: '0.85em',
    });
    const input = make('input');
    input.type = 'text';
    input.placeholder = 'ابحث عن أمر…';
    input.setAttribute('aria-label', 'Search query');
    input.style.flex = '1';
    input.style.minInlineSize = '0';
    const clear = make('button', '×');
    clear.type = 'button';
    clear.setAttribute('aria-label', 'Clear');
    field.append(adornment, chip, input, clear);

    const readout = make('p');
    readout.setAttribute('aria-live', 'off');
    const insert = make('button', 'Insert mixed sample');
    insert.type = 'button';

    const update = (): void => {
      const dirs = resolveQueryDirections({
        dir: setting,
        inputDir: setting === 'auto' ? 'auto' : undefined,
        query: input.value,
        placeholder: input.placeholder,
      });
      // lang and dir are propagated so assistive technology picks the matching voice.
      field.dir = dirs.dir;
      field.lang = dirs.dir === 'rtl' ? 'ar' : 'en';
      input.dir = dirs.inputDir;
      const prefix = detectPrefix(input.value, PREFIXES);
      chip.hidden = prefix === undefined;
      chip.textContent = prefix ?? '';
      readout.textContent =
        `Prefix at logical index 0: ${prefix ?? 'none'}. ` +
        `Layout: ${dirs.dir}. Input text: ${dirs.inputDir}. ` +
        `Adornment side: ${physicalSide('start', dirs.dir)}. ` +
        `Clear button side: ${physicalSide('end', dirs.dir)}.`;
    };

    input.addEventListener('input', update);
    clear.addEventListener('click', () => {
      input.value = '';
      update();
      input.focus();
    });
    insert.addEventListener('click', () => {
      input.value = SAMPLE;
      update();
      input.focus();
    });

    update();
    target.replaceChildren(field, insert, readout);
  },
};

export default example;