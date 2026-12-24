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

const GENERATOR = `function getSeededRows(count) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: \`Product \${index + 1}\`,
    category: ['Tools', 'Paper', 'Cables'][index % 3],
    price: ((index * 37) % 90) + 10,
    stock: (index * 13) % 50,
  }));
}`;

const IMPORT = "import '@warlockcode/warui';";
const indent = (text: string, spaces: number): string =>
  text.replace(/^/gm, ' '.repeat(spaces));

/** The code of one framework that draws the list the controls show. */
export function getPlaygroundSource(
  frame: Framework,
  values: PlaygroundValues,
): string {
  const setup = getSetupCode(values);
  const body = `const list = document.querySelector('war-data-view');\n${setup}`;
  const tag = '<war-data-view></war-data-view>';
  switch (frame) {
    case 'html':
      return `${tag}\n<script type="module">\n  ${IMPORT}\n\n${indent(`${GENERATOR}\n\n${body}`, 2)}\n</script>`;
    case 'react':
      return `import { useEffect, useRef } from 'react';\n${IMPORT}\n\n${GENERATOR}\n\nexport function Example() {\n  const ref = useRef(null);\n  useEffect(() => {\n    const list = ref.current;\n${indent(setup, 4)}\n  }, []);\n  return <war-data-view ref={ref}></war-data-view>;\n}`;
    case 'vue':
      return `<script setup>\nimport { onMounted, ref } from 'vue';\n${IMPORT}\n\n${GENERATOR}\n\nconst view = ref(null);\nonMounted(() => {\n  const list = view.value;\n${indent(setup, 2)}\n});\n</script>\n\n<template><war-data-view ref="view"></war-data-view></template>`;
    case 'angular':
      return `import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, ViewChild } from '@angular/core';\n${IMPORT}\n\n${GENERATOR}\n\n@Component({\n  selector: 'app-example',\n  template: '<war-data-view #view></war-data-view>',\n  schemas: [CUSTOM_ELEMENTS_SCHEMA],\n})\nexport class ExampleComponent {\n  @ViewChild('view') view!: ElementRef;\n  ngAfterViewInit() {\n    const list = this.view.nativeElement;\n${indent(setup, 4)}\n  }\n}`;
    case 'blazor':
      return `@inject IJSRuntime JS\n\n${tag}\n\n@* wwwroot/example.js, loaded as a module: *@\n@*\n${indent(`${IMPORT}\n${GENERATOR}\n${body}`, 2)}\n*@`;
  }
}
