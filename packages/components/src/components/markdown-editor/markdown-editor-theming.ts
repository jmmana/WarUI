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

const getThemeName = (
  value: string | null | undefined,
): ResolvedTheme | undefined =>
  NAMES.includes(value ?? '') ? (value as ResolvedTheme) : undefined;

const getDarkMedia = (): MediaQueryList | undefined =>
  globalThis.matchMedia?.('(prefers-color-scheme: dark)');

/** `theme` itself, or for `auto` the closest ancestor's theme, then the system's. */
function resolveEditorTheme(
  editor: WarMarkdownEditor,
): ResolvedTheme | undefined {
  return (
    getThemeName(editor.theme) ??
    nearestAncestor(
      editor,
      (element) =>
        getThemeName(element.getAttribute('data-war-theme')) ??
        getThemeName(element.getAttribute('data-theme')) ??
        (element.classList.contains('dark') ? 'dark' : undefined),
    ) ??
    (getDarkMedia()?.matches || getComputedStyle(editor).colorScheme === 'dark'
      ? 'dark'
      : undefined)
  );
}

/** Writes `data-theme` and `data-density` of the base. */
function setLookAttributes(editor: WarMarkdownEditor): void {
  const base = editor.renderRoot.querySelector<HTMLElement>('.base');
  if (!base) return;
  const theme = resolveEditorTheme(editor);
  if (theme) base.dataset['theme'] = theme;
  else delete base.dataset['theme'];
  const density = editor.density ?? getRatingProviderValues(editor).density;
  if (density === 'compact') base.dataset['density'] = density;
  else delete base.dataset['density'];
}

/** Adds or removes the callouts extension for `enableGitHubAlerts`. */
function setAlertsExtension(editor: WarMarkdownEditor, on: boolean): void {
  const others = { ...editor.extensions };
  delete others.admonitions;
  editor.extensions = on ? { ...others, admonitions: true } : others;
}

/** Keeps `data-theme` of the base in step with the page. */
export function createController(
  editor: WarMarkdownEditor,
): ReactiveController {
  const apply = () => setLookAttributes(editor);
  const observer = new MutationObserver(apply);
  let stop: (() => void) | undefined;
  let renderers = editor.previewRenderers;
  let hasAlerts = false;
  return {
    hostUpdate() {
      if (renderers !== editor.previewRenderers) {
        renderers = editor.previewRenderers;
        getMarkdownEditorInternals(getMarkdownEditorHost(editor))
          .containerVersion++;
      }
      const wanted = !!editor.enableGitHubAlerts;
      if (wanted === hasAlerts) return;
      hasAlerts = wanted;
      setAlertsExtension(editor, wanted);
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
      getDarkMedia()?.addEventListener('change', apply);
      stop = syncUiConfig(apply);
      apply();
    },
    hostDisconnected() {
      observer.disconnect();
      stop?.();
      getDarkMedia()?.removeEventListener('change', apply);
    },
    hostUpdated: apply,
  };
}
