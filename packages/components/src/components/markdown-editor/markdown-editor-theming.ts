/** Writes on the base what `theme="auto"` finds around the editor, and keeps it up to date. */
import type { ReactiveController } from 'lit';
import { nearestAncestor, type ResolvedTheme } from '../../base/theme-scope.js';
import type { WarMarkdownEditor } from './war-markdown-editor.js';

const NAMES: readonly string[] = ['light', 'dark', 'high-contrast'];

const named = (value: string | null | undefined): ResolvedTheme | undefined =>
  NAMES.includes(value ?? '') ? (value as ResolvedTheme) : undefined;

const media = (): MediaQueryList | undefined =>
  globalThis.matchMedia?.('(prefers-color-scheme: dark)');

/** `theme` itself, or for `auto` the closest ancestor's theme, then the system's. */
function resolveEditorTheme(
  editor: WarMarkdownEditor,
): ResolvedTheme | undefined {
  return (
    named(editor.theme) ??
    nearestAncestor(
      editor,
      (element) =>
        named(element.getAttribute('data-war-theme')) ??
        named(element.getAttribute('data-theme')) ??
        (element.classList.contains('dark') ? 'dark' : undefined),
    ) ??
    (media()?.matches || getComputedStyle(editor).colorScheme === 'dark'
      ? 'dark'
      : undefined)
  );
}

/** Keeps `data-theme` of the base in step with the page. */
export function createController(
  editor: WarMarkdownEditor,
): ReactiveController {
  const apply = () => {
    const base = editor.renderRoot.querySelector<HTMLElement>('.base');
    if (!base) return;
    const theme = resolveEditorTheme(editor);
    if (theme) base.dataset['theme'] = theme;
    else delete base.dataset['theme'];
  };
  const observer = new MutationObserver(apply);
  return {
    hostConnected() {
      for (
        let node: Node | null = editor.parentNode;
        node;
        node = node.parentNode ?? (node as ShadowRoot).host
      )
        observer.observe(node, {
          attributeFilter: ['data-theme', 'data-war-theme', 'class', 'style'],
        });
      media()?.addEventListener('change', apply);
      apply();
    },
    hostDisconnected() {
      observer.disconnect();
      media()?.removeEventListener('change', apply);
    },
    hostUpdated: apply,
  };
}
