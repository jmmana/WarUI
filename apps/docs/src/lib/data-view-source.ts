import type { Framework } from './examples.js';
import {
  PLAYGROUND_COLUMNS,
  type PlaygroundValues,
} from './data-view-playground.js';

const DEFAULTS = { density: 'standard', selection: 'none', headers: true };

/** The statements that put the knob values on an element named `list`. */
export function getSetupCode(values: PlaygroundValues): string {
  const all = !values.onlyChanged;
  const lines = [
    "list.keyField = 'id';",
    "list.layout = 'table';",
    `list.rowColumns = ${JSON.stringify(PLAYGROUND_COLUMNS)};`,
  ];
  if (all || values.headers !== DEFAULTS.headers)
    lines.push(`list.showRowHeader = ${String(Boolean(values.headers))};`);
  if (all || values.selection !== DEFAULTS.selection)
    lines.push(`list.selectionMode = '${String(values.selection)}';`);
  if (all || values.density !== DEFAULTS.density)
    lines.push(`list.setDensity('${String(values.density)}');`);
  // Large inline data is written as the function that makes it.
  lines.push(`list.data = getSeededRows(${Number(values.count)});`);
  return lines.join('\n');
}

/** The function that writes the rows, with types for the TypeScript variants. */
const getGenerator = (
  count: string,
) => `function getSeededRows(count${count}) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: \`Product \${index + 1}\`,
    category: ['Tools', 'Paper', 'Cables'][index % 3],
    price: ((index * 37) % 90) + 10,
    stock: (index * 13) % 50,
  }));
}`;

const IMPORT = "import '@warlockcode/warui';";
const ELEMENT_TYPE =
  "import type { WarDataView as DataViewElement } from '@warlockcode/warui';";
const TAG = '<war-data-view></war-data-view>';
const indent = (text: string, spaces: number): string =>
  text.replace(/^/gm, ' '.repeat(spaces));

/** The script of a page that has the element in its markup. */
export function getScriptCode(values: PlaygroundValues): string {
  return `${IMPORT}\n\n${getGenerator('')}\n\nconst list = document.querySelector('war-data-view');\n${getSetupCode(values)}`;
}

function getReactSource(setup: string): string {
  return `import { useEffect, useRef } from 'react';
import { WarDataView } from '@warlockcode/warui-react';
${ELEMENT_TYPE}

${getGenerator(': number')}

export function Example() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const list = ref.current as DataViewElement;
${indent(setup, 4)}
  }, []);
  return <WarDataView ref={ref} />;
}
`;
}

function getVueSource(setup: string): string {
  return `<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { WarDataView } from '@warlockcode/warui-vue';
${ELEMENT_TYPE}

${getGenerator(': number')}

const view = ref<InstanceType<typeof WarDataView> | null>(null);
onMounted(() => {
  const list = view.value!.$el as DataViewElement;
${indent(setup, 2)}
});
</script>

<template><WarDataView ref="view" /></template>
`;
}

function getAngularSource(setup: string): string {
  return `import { Component, ElementRef, ViewChild, type AfterViewInit } from '@angular/core';
import { WarDataView } from '@warlockcode/warui-angular';
${ELEMENT_TYPE}

${getGenerator(': number')}

@Component({
  selector: 'app-example',
  imports: [WarDataView],
  template: '<war-data-view-angular #view />',
})
export class ExampleComponent implements AfterViewInit {
  @ViewChild('view', { read: ElementRef }) view!: ElementRef<HTMLElement>;

  ngAfterViewInit(): void {
    const list = this.view.nativeElement.querySelector('war-data-view') as DataViewElement;
${indent(setup, 4)}
  }
}
`;
}

/** The code of one framework that draws the list the controls show. */
export function getPlaygroundSource(
  frame: Framework,
  values: PlaygroundValues,
): string {
  const setup = getSetupCode(values);
  switch (frame) {
    case 'html':
      return `${TAG}\n<script type="module">\n${indent(getScriptCode(values), 2)}\n</script>\n`;
    case 'react':
      return getReactSource(setup);
    case 'vue':
      return getVueSource(setup);
    case 'angular':
      return getAngularSource(setup);
    case 'blazor':
      return `${TAG}\n\n@* Save as a module next to the page and load it once the element is drawn:\n\n${indent(getScriptCode(values), 2)}\n*@\n`;
  }
}
