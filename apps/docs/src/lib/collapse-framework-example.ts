import type { Example } from './examples.js';

type IntegrationExample = Omit<Example, 'element' | 'sources'>;

export const entry = '@warlockcode/warui/components/collapse/war-collapse';
export const plainSource = `<war-collapse label="Details">
  <p>Additional information inside the panel.</p>
</war-collapse>
<script type="module">
  import 'https://ui.warlockcode.com/assets/war-collapse.mjs';
  document.querySelector('war-collapse').addEventListener('war-toggle', ({ detail }) => {
    console.log(detail.open);
  });
</script>`;

export function frameworkExample(
  demo: IntegrationExample,
  sources: Partial<Example['sources']> = {},
): Example {
  return {
    element: 'war-collapse',
    status: 'stable',
    ...demo,
    sources: {
      html: plainSource,
      react: '<WarCollapse label="Details" onToggle={handleToggle} />',
      angular:
        '<war-collapse-angular label="Details" (toggle)="handleToggle($event)" />',
      vue: '<WarCollapse label="Details" @toggle="handleToggle" />',
      blazor: '<WarCollapse Label="Details" OnToggle="HandleToggle" />',
      ...sources,
    },
  };
}

export async function native(target: HTMLElement, label = 'Details') {
  await import('@warlockcode/warui/components/collapse/war-collapse');
  const el = target.ownerDocument.createElement('war-collapse');
  el.label = label;
  el.textContent = 'Additional information inside the panel.';
  target.append(el);
  return el;
}

export function panel(target: HTMLElement, label: string) {
  const result = target.ownerDocument.createElement('output');
  result.setAttribute('aria-label', label);
  target.append(result);
  return result;
}

export function cleanupOnRemoval(
  target: HTMLElement,
  cleanup: () => void,
): void {
  const parent = target.parentNode;
  if (!parent) return;
  const observer = new MutationObserver(() => {
    if (target.parentNode === parent) return;
    observer.disconnect();
    cleanup();
  });
  observer.observe(parent, { childList: true });
}
