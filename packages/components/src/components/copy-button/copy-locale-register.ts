import type { WarElement } from '../../base/war-element.js';
import { copyButtonMessages } from './copy-button-constants.js';
import { getCopyButtonHost } from './copy-button-host.js';
import { updateLocalizedFeedback } from './copy-locale-formatting.js';

/** Registers global message overrides for all copy buttons in a locale and refreshes their feedback. */
export function setCopyButtonLocaleMessages(
  locale: string,
  catalog: Readonly<Record<string, unknown>>,
  instances: Iterable<WarElement>,
): Record<string, string[]> {
  const rejected = copyButtonMessages.register(locale, catalog);
  for (const button of instances) {
    updateLocalizedFeedback(getCopyButtonHost(button));
    button.requestUpdate();
  }
  return rejected;
}
