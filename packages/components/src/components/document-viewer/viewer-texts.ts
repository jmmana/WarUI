// Built-in texts of the viewer. The English stays inline at each use; other
// languages come from `components/document-viewer/locales/<lang>`.
import type { en } from '@warlockcode/warui-core/i18n/messages/document-viewer';
import { registeredMessage } from '@warlockcode/warui-core/i18n/registry';

/** Returns a built-in text in the language of the viewer that holds `node`. */
export function getViewerText(
  node: Node | null,
  key: keyof typeof en,
  english: string,
  values: Readonly<Record<string, string | number>> = {},
): string {
  const root = node?.getRootNode() as Partial<ShadowRoot> | undefined;
  const element = (root?.host ?? node) as HTMLElement | null | undefined;
  const lang =
    element?.lang || element?.ownerDocument.documentElement.lang || 'en';
  const text = registeredMessage(key, lang);
  return (typeof text === 'string' ? text : english).replace(
    /\{(\w+)\}/g,
    (slot, name: string) => String(values[name] ?? slot),
  );
}
