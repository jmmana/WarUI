import type { WarCodeEditor } from '@warlockcode/warui';
import type { Example } from './examples.js';

export const CODE_EDITOR_QUERY = [
  '-- Orders of the last month',
  'select c.name, sum(o.total) as total',
  'from customers c',
  'join orders o on o.customer_id = c.id',
  "where o.created_at >= '2026-01-01'",
  'group by c.name',
  'order by total desc;',
].join('\n');

/** The same markup for every framework, with its own tag. */
export function codeEditorSources(
  attributes = '',
  script = '',
): Example['sources'] {
  const html = `<war-code-editor language="sql" line-numbers${attributes}></war-code-editor>`;
  return {
    html: `${html}${script ? `\n<script type="module">\n  const editor = document.querySelector('war-code-editor');\n  ${script}\n</script>` : ''}`,
    react: `<WarCodeEditor language="sql" lineNumbers${attributes} />`,
    angular: `<war-code-editor-angular language="sql" line-numbers${attributes}></war-code-editor-angular>`,
    vue: `<WarCodeEditor language="sql" line-numbers${attributes} />`,
    blazor: `<WarCodeEditor Language="sql" LineNumbers="true"${attributes} />`,
  };
}

/** Puts an editor with a line that shows the last event in `target`. */
export async function renderCodeEditor(
  target: HTMLElement,
  properties: Partial<WarCodeEditor>,
): Promise<WarCodeEditor> {
  await import('@warlockcode/warui/components/code-editor/war-code-editor');
  const document = target.ownerDocument;
  const editor = document.createElement('war-code-editor');
  const output = document.createElement('p');
  output.setAttribute('aria-live', 'polite');
  Object.assign(editor, {
    language: 'sql',
    lineNumbers: true,
    label: 'SQL query',
    value: CODE_EDITOR_QUERY,
    ...properties,
  });
  editor.addEventListener('war-run', (event) => {
    const { value, selection } = (
      event as CustomEvent<{ value: string; selection: string }>
    ).detail;
    output.textContent = `Run: ${(selection || value).split('\n')[0]}`;
  });
  target.replaceChildren(editor, output);
  await editor.updateComplete;
  return editor;
}
