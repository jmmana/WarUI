import { WarElement } from '../../base/war-element.js';
import type { WarResultPageStatus, WarResultPageAction } from './result-page-types.js';
import { enumOr } from '../../base/variants.js';
import { STATUSES, PRESETS, PRESET_DEFAULTS } from './result-page-values.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { type WarResultPageMessages, resultPageMessages } from './result-page-messages.js';
import { text } from './result-page-format.js';
import { getResultPageHost } from './result-page-host.js';

/** Resolved status, preset, locale, strings and action list of the result page. */
export abstract class ResultPageBaseState extends WarElement {
  /** Status after the preset and the fallback are applied. */
  get resolvedStatus(): WarResultPageStatus {
    const host = getResultPageHost(this);
    return enumOr(
      host.status,
      STATUSES,
      this.presetConfig?.status ?? ('info' as const),
    );
  }


  private get presetConfig() {
    const host = getResultPageHost(this);
    const preset = enumOr(host.preset, PRESETS, undefined);
    return preset ? PRESET_DEFAULTS[preset] : undefined;
  }


  private get resolvedLocale(): string {
    const host = getResultPageHost(this);
    return (
      host.locale ||
      WarUIConfig.get().locale ||
      closestAttribute(this, 'lang') ||
      'en'
    );
  }


  private get strings(): WarResultPageMessages {
    const host = getResultPageHost(this);
    return {
      ...resultPageMessages(this.resolvedLocale),
      ...host.messages,
    };
  }


  private get actionList(): (WarResultPageAction & { id: string })[] {
    const host = getResultPageHost(this);
    if (!Array.isArray(host.actions)) return [];
    return (host.actions as unknown[])
      .filter(
        (action): action is WarResultPageAction =>
          typeof action === 'object' && action !== null,
      )
      .map((action, index) => ({
        ...action,
        label: text(action.label),
        id: action.id || `action-${index + 1}`,
      }));
  }
}
