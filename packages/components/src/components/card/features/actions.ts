/** Declarative actions: buttons, menus, confirmation, shortcuts and results. */
import { CardActions } from '../card-actions.js';
import { renderName } from '../card-announce-format-menu.js';
import { resolveActionOrder } from '../card-format.js';
import type { CardHost } from '../card-host.js';
import { getWorking } from '../card-input-events.js';

export { actionStyles as styles } from '../card-actions-styles.js';

const instances = new WeakMap<CardHost, CardActions>();

/** The actions of one card, created on first use. */
export function getActions(host: CardHost): CardActions {
  let actions = instances.get(host);
  if (!actions) instances.set(host, (actions = createActions(host)));
  return actions;
}

/** Creates the actions of a card, wired to the card. */
function createActions(host: CardHost): CardActions {
  return new CardActions(host, {
    emit: (name, detail, options) => host.emit(name, detail, options),
    message: (key, values) => host.i18n.message(key, values),
    navigate: (url, newTab) => host.navigate(url, newTab),
    rtl: () => host.rtl(),
    primaryLast: () =>
      resolveActionOrder(host.actionOrder, host.i18n.locale) === 'primary-last',
    announce: (text) => {
      host.announcement = text;
    },
    name: () => renderName(host),
    blocked: () => getWorking(host),
    uid: () => host.uid,
  });
}
