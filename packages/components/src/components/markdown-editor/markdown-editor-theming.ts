/** Writes on the base the theme and density in effect around the editor, and keeps them up to date. */
import type { ReactiveController } from 'lit';
import { getRendererOptions } from './markdown-editor-preview-renderers.js';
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

/** `theme` itself; for `auto` the closest ancestor's theme, then the system's; unset, none. */
function resolveEditorTheme(
  editor: WarMarkdownEditor,
): ResolvedTheme | undefined {
  if (editor.theme !== 'auto') return getThemeName(editor.theme);
  return (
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
  // Restyle the selection only when the token is set, else the browser's stays.
  base.toggleAttribute(
    'data-selection',
    !!getComputedStyle(editor).getPropertyValue('--war-md-selection-bg').trim(),
  );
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

/** Watches what `theme="auto"` follows, only while it is asked for. */
function createThemeWatcher(editor: WarMarkdownEditor, apply: () => void) {
  const observer = new MutationObserver(apply);
  let isWatching = false;
  return (on: boolean): void => {
    if (on === isWatching) return;
    isWatching = on;
    if (!on) {
      observer.disconnect();
      getDarkMedia()?.removeEventListener('change', apply);
      return;
    }
    for (
      let node: Node | null = editor.parentNode;
      node;
      node = node.parentNode ?? (node as ShadowRoot).host
    )
      observer.observe(node, {
        attributeFilter: ['data-theme', 'data-war-theme', 'class', 'style'],
      });
    getDarkMedia()?.addEventListener('change', apply);
  };
}

/** Keeps `data-theme` of the base in step with the page. */
export function createController(
  editor: WarMarkdownEditor,
): ReactiveController {
  const apply = () => {
    setWatching(editor.theme === 'auto' && editor.isConnected);
    setLookAttributes(editor);
  };
  const setWatching = createThemeWatcher(editor, () =>
    setLookAttributes(editor),
  );
  let stop: (() => void) | undefined;
  // Unset at first: renderers given before this code arrived redraw once.
  let renderers: WarMarkdownEditor['previewRenderers'];
  let hasAlerts = false;
  return {
    hostUpdate() {
      if (renderers !== editor.previewRenderers) {
        renderers = editor.previewRenderers;
        const internals = getMarkdownEditorInternals(
          getMarkdownEditorHost(editor),
        );
        internals.renderOptions = getRendererOptions(editor);
        internals.containerVersion++;
      }
      const wanted = !!editor.enableGitHubAlerts;
      if (wanted === hasAlerts) return;
      hasAlerts = wanted;
      setAlertsExtension(editor, wanted);
    },
    hostConnected() {
      stop = syncUiConfig(apply);
      apply();
    },
    hostDisconnected() {
      setWatching(false);
      stop?.();
    },
    hostUpdated: apply,
  };
}
