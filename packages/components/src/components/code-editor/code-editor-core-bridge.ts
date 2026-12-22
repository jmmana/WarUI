import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage } from '../../base/messages.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { CodeEditorHost, EditorBridge } from './code-editor-bridge.js';

/** The locale the editor speaks: the configured one or the nearest `lang`. */
export function resolveEditorLocale(host: Element): string {
  return resolveLocale(
    WarUIConfig.get().locale,
    closestAttribute(host, 'lang'),
  );
}

/** Creates the object that features use to read and change the editor. */
export function createBridge(
  host: CodeEditorHost,
  emit: EditorBridge['emit'],
  commit: (text: string) => void,
): EditorBridge {
  const bridge: EditorBridge = {
    marks: new Map(),
    keys: new Map(),
    painters: new Set(),
    editListeners: new Set(),
    focusValue: '',
    emit,
    input: () => host.renderRoot?.querySelector('textarea') ?? null,
    state: () => getState(host, bridge),
    applyEdit: (next, group = '') => {
      const input = bridge.input();
      if (!input || host.readOnly || host.effectivelyDisabled) return;
      if (input.value !== next.text) input.value = next.text;
      input.setSelectionRange(next.start, next.end);
      commit(next.text);
      for (const listen of bridge.editListeners) listen(group, '');
    },
    paint: () => {
      for (const painter of bridge.painters) painter();
    },
    announce: (text) => {
      const region = host.renderRoot?.querySelector('.announce');
      if (region) region.textContent = text;
    },
    text: (key, values) =>
      lookupMessage(key, resolveEditorLocale(host), values),
  };
  return bridge;
}

/** Text and selection as they are now. */
function getState(
  host: CodeEditorHost,
  bridge: EditorBridge,
): ReturnType<EditorBridge['state']> {
  const input = bridge.input();
  const text = input?.value ?? host.value;
  return {
    text,
    start: input?.selectionStart ?? 0,
    end: input?.selectionEnd ?? 0,
  };
}
