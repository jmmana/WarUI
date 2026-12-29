/** Languages, direction and formats by method. */
import type { Core } from './api-core.js';
import {
  applyTranslation,
  formatText,
  getGridMessage,
  getText,
  loaded,
  resolveGridLocale,
} from './grid-language.js';
import {
  getMessageKeys,
  handleBundleNews,
  hasBundle,
  parseBundle,
  parseLocale,
  applyLocaleMessages,
  closeLocaleMessages,
} from './locale-bundles.js';
import { getResolvedDirection } from './localize.js';
import { formatDisplay } from './localized-editors.js';
import { setLocaleError } from './locale-error.js';
import { getRegion } from './binding.js';
import type { WarPropertyMessages } from './locale-bundles.js';
import type { MessageValues } from '@warlockcode/warui-core';

const emitLanguage = (grid: EventTarget, name: string, detail: object) =>
  grid.dispatchEvent(
    new CustomEvent(`war-${name}`, { detail, bubbles: true, composed: true }),
  );

/** The asks of `loadMessages`: one per locale, and only the last one wins. */
function createLoader(core: Core) {
  const pending = new Map<string, Promise<void>>();
  let turn = 0;
  const load = (tag: string): Promise<void> => {
    let task = pending.get(tag);
    if (!task) {
      task = core.grid.loadMessages!(tag)
        .then((bundle) => {
          const own =
            loaded.get(core.grid) ?? new Map<string, WarPropertyMessages>();
          loaded.set(core.grid, own.set(tag, parseBundle(bundle)));
        })
        .finally(() => pending.delete(tag));
      pending.set(tag, task);
    }
    return task;
  };
  return async function setLocale(tag: string): Promise<void> {
    const { grid } = core;
    const next = parseLocale(tag) ?? tag;
    const mine = ++turn;
    setLocaleError(grid);
    const isNeeded =
      grid.loadMessages && !hasBundle(next) && !loaded.get(grid)?.has(next);
    if (isNeeded) {
      grid.setAttribute('aria-busy', 'true');
      emitLanguage(grid, 'locale-loading', { locale: next });
      try {
        await load(next);
      } catch (error) {
        if (mine !== turn) return;
        grid.removeAttribute('aria-busy');
        emitLanguage(grid, 'locale-load-error', { locale: next, error });
        const context = core.context();
        const message = context.text('propertyGridLocaleFailed', {
          locale: next,
        });
        getRegion(grid).announce(message);
        setLocaleError(grid, message);
        throw error;
      }
      if (mine !== turn) return;
      grid.removeAttribute('aria-busy');
    }
    grid.locale = next;
    await core.draw();
  };
}

/** `setLocale`, the messages, the announcements and the shown value. */
export function createLanguage(core: Core) {
  const { grid } = core;
  const getLocale = () => resolveGridLocale(grid, core.context().locale);
  const stop = handleBundleNews((locale) => {
    emitLanguage(grid, 'messages-change', { locale });
    grid.requestUpdate();
  });
  core.add({ destroyed: stop });
  return {
    getLocale,
    setLocale: createLoader(core),
    getResolvedDirection: () => getResolvedDirection(grid),
    getMessageKeys,
    getMessage: (key: string) => getText(grid, key, getLocale()),
    formatMessage: (key: string, values?: MessageValues) => {
      const message = getGridMessage(grid, key, getLocale());
      return message === undefined
        ? ''
        : formatText(grid, message, getLocale(), values ?? {});
    },
    translateAgain: (text: string) => applyTranslation(grid, text, getLocale()),
    registerMessages: applyLocaleMessages,
    unregisterMessages: closeLocaleMessages,
    announce: (key: string, values?: MessageValues) =>
      getRegion(grid).announce(core.context().text(key, values)),
    getDisplayValue(path: string): string | undefined {
      const keys = core.getKeys(path);
      if (!keys) return undefined;
      const wanted = core.format(keys);
      const row = core
        .rows()
        .find(
          (one) => one.kind === 'property' && core.format(one.path) === wanted,
        );
      return row?.kind === 'property'
        ? formatDisplay(core.context(), row)
        : undefined;
    },
  };
}
