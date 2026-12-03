import type { Example } from './examples.js';

type IntegrationExample = Omit<Example, 'element' | 'sources'>;

export const entry =
  '@warlockcode/warui/components/empty-state/war-empty-state';
export const plainSource = `<war-empty-state type="first-use"></war-empty-state>
<script type="module">
  import 'https://ui.warlockcode.com/assets/war-empty-state.mjs';
  document.querySelector('war-empty-state').addEventListener('war-action', ({ detail }) => {
    console.log(detail.action);
  });
</script>`;

export function frameworkExample(
  demo: IntegrationExample,
  sources: Partial<Example['sources']> = {},
): Example {
  return {
    element: 'war-empty-state',
    status: 'stable',
    ...demo,
    sources: {
      html: plainSource,
      react: '<WarEmptyState type="first-use" onAction={handleAction} />',
      angular:
        '<war-empty-state-angular type="first-use" (action)="handleAction($event)" />',
      vue: '<WarEmptyState type="first-use" @action="handleAction" />',
      blazor:
        '<WarEmptyState Type="@(System.Text.Json.JsonSerializer.SerializeToElement("first-use"))" OnAction="HandleAction" />',
      ...sources,
    },
  };
}

export async function native(target: HTMLElement, title?: string) {
  await import('@warlockcode/warui/components/empty-state/war-empty-state');
  const el = target.ownerDocument.createElement('war-empty-state');
  el.type = 'first-use';
  if (title) el.title = title;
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
