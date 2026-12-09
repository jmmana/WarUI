/**
 * Framework tabs for a Grid example. The snippet is a self-contained script that
 * builds a real `<war-grid>` inside an element called `target`; each tab shows
 * how that script is mounted in the framework.
 */
import type { Framework } from './examples.js';

const split = (snippet: string) => {
  const imports =
    /^(?:import[\s\S]*?from\s+'[^']+';\n+)+/.exec(snippet)?.[0] ?? '';
  return {
    imports: imports.trim(),
    body: snippet.slice(imports.length).trim(),
  };
};

const indent = (text: string, spaces: number) =>
  text.replace(/^(?=.)/gm, ' '.repeat(spaces));

export function gridSources(snippet: string): Record<Framework, string> {
  const { imports, body } = split(snippet);
  const head = imports ? `${imports}\n` : '';
  const run = /(^|[^.\w])await\s/.test(body) ? 'async ' : '';
  const mount = `${run}function mount(target: HTMLElement) {\n${indent(body, 2)}\n}`;
  return {
    html: `${head}\n// <div id="app"></div>\nconst target = document.querySelector<HTMLElement>('#app')!;\n\n${body}\n`,
    react: `import { useEffect, useRef } from 'react';\n${head}\n${mount}\n\nexport function Example() {\n  const host = useRef<HTMLDivElement>(null);\n  useEffect(() => {\n    const target = host.current!;\n    void mount(target);\n    return () => target.replaceChildren();\n  }, []);\n  return <div ref={host} />;\n}\n`,
    angular: `import { afterNextRender, Component, ElementRef, inject } from '@angular/core';\n${head}\n${mount}\n\n@Component({ selector: 'app-example', template: '' })\nexport class ExampleComponent {\n  constructor() {\n    const host = inject<ElementRef<HTMLElement>>(ElementRef);\n    afterNextRender(() => void mount(host.nativeElement));\n  }\n}\n`,
    vue: `<script setup lang="ts">\nimport { onMounted, useTemplateRef } from 'vue';\n${head}\n${mount}\n\nconst host = useTemplateRef<HTMLDivElement>('host');\nonMounted(() => void mount(host.value!));\n</script>\n\n<template>\n  <div ref="host"></div>\n</template>\n`,
    blazor: `// Example.razor.js, loaded with JS.InvokeAsync<IJSObjectReference>("import", "./Example.razor.js")\n// and called with module.InvokeVoidAsync("mount", elementReference).\n${head}\nexport ${mount}\n`,
  };
}

/** Tabs for an example whose running module (`export function mount(target)`) is shown as it is. */
export function moduleSources(module: string): Record<Framework, string> {
  const marker = 'export function mount(target: HTMLElement) {\n';
  const [head = '', rest = ''] = module.split(marker);
  const body = rest.slice(0, rest.lastIndexOf('}')).replace(/^ {2}/gm, '');
  return gridSources(`${head}${body}`);
}
