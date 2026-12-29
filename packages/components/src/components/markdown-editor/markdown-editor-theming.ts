/** Writes on the base the theme and density in effect around the editor, and keeps them up to date. */
import type { ReactiveController } from 'lit';
import { nearestAncestor, type ResolvedTheme } from '../../base/theme-scope.js';
import {
  getRatingProviderValues,
  syncUiConfig,
} from '../../base/ui-config-providers.js';
import { getMarkdownEditorHost } from './markdown-editor-host.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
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
    const density = editor.density ?? getRatingProviderValues(editor).density;
    if (density === 'compact') base.dataset['density'] = density;
    else delete base.dataset['density'];
  };
  const observer = new MutationObserver(apply);
  let stop: (() => void) | undefined;
  let renderers = editor.previewRenderers;
  let alerts = false;
  return {
    hostUpdate() {
      if (renderers !== editor.previewRenderers) {
        renderers = editor.previewRenderers;
        getMarkdownEditorInternals(getMarkdownEditorHost(editor))
          .containerVersion++;
      }
      const wanted = !!editor.enableGitHubAlerts;
      if (wanted === alerts) return;
      alerts = wanted;
      const { admonitions: _, ...others } = editor.extensions ?? {};
      editor.extensions = wanted ? { ...others, admonitions: true } : others;
    },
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
      stop = syncUiConfig(apply);
      apply();
    },
    hostDisconnected() {
      observer.disconnect();
      stop?.();
      media()?.removeEventListener('change', apply);
    },
    hostUpdated: apply,
  };
}
