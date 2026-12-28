import { warningCodes } from './dev-warnings-catalog.js';
import { getFindings, type Finding } from './dev-warnings-checks.js';
import type {
  WarDataViewWarning,
  WarDataViewWarningCode,
} from './dev-warnings-types.js';
import { WarDataView } from './war-data-view.js';

export { warningCodes };
export type { WarDataViewWarning, WarDataViewWarningCode };

const DOCS = 'https://warui.warlockcode.com/components/data-view/DATA-A14-F10/';
let isEnabled = false;
let fresh: WarDataView | undefined;

/** Sends each finding of one element once, unless its code is suppressed. */
function createReporter(view: WarDataView) {
  const sent = new Set<string>();
  const send = ({ code, cause, message, details }: Finding): void => {
    const key = `${code}:${cause}`;
    if (sent.has(key) || view.suppressWarnings?.includes(code)) return;
    sent.add(key);
    const link = `${DOCS}#${code.toLowerCase()}`;
    const warning: WarDataViewWarning = {
      code,
      message: `${code}: ${message} ${warningCodes[code].fix} ${link}`,
      details,
      link,
    };
    console.warn(warning.message);
    view.onWarning?.(warning);
  };
  return (): void => {
    if (view.devMode === false || !view.isConnected) return;
    fresh ??= document.createElement('war-data-view') as WarDataView;
    for (const code of view.suppressWarnings ?? []) {
      if (code in warningCodes) continue;
      const message = `"${code}" is not a warning code.`;
      send({ code: 'WDV-W006', cause: code, message, details: { code } });
    }
    getFindings(view, fresh).forEach(send);
  };
}

/**
 * Checks the configuration of every data view and reports problems in the
 * console and to `onWarning`. Call it in development only: an application that
 * does not import this module ships none of its code or texts.
 */
export function loadDataViewWarnings(): void {
  if (isEnabled || typeof document === 'undefined') return;
  isEnabled = true;
  const attach = (view: WarDataView) =>
    view.addController({ hostUpdated: createReporter(view) });
  WarDataView.addInitializer((host) => attach(host as WarDataView));
  for (const view of document.querySelectorAll('war-data-view')) {
    attach(view as WarDataView);
    (view as WarDataView).requestUpdate();
  }
}
