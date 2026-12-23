// Areas and shared names under the naming standard (CONTRIBUTING.md, unbreakable rule 4): a shared
// function lives in `functions/<area>/<kebab-name>.ts` and its name is an approved verb + object.
import { nameKey, words } from './names.mjs';

export const AREAS = ['form', 'icon', 'keyboard', 'popup', 'intl', 'theme', 'layout', 'data', 'a11y', 'events', 'dom', 'misc'];
export const APPROVED_VERBS = ['render', 'get', 'set', 'handle', 'format', 'parse', 'load', 'create', 'update', 'apply', 'resolve',
  'sync', 'emit', 'measure', 'toggle', 'open', 'close', 'focus', 'compute', 'is', 'has', 'can'];
export const FUNCTIONS_DIR = 'packages/components/src/functions';

const has = (s, re) => re.test(s);

/** Functional area of one function, from its name, the platform APIs it touches and its strings. */
export function getFunctionArea(fn) {
  const nk = nameKey(fn.name, fn.dir);
  const apis = fn.apis;
  if (has(apis, /(^|\|)form:/) || has(nk, /(^|-)(form|formvalue|validity|validation|validate|validator|check-validity|report-validity|default-value|submit|required)(-|$)/)) return 'form';
  if (fn.svg_paths > 0 || has(nk, /(^|-)(icon|icons|glyph|svg-icon|chevron|caret|spinner|checkmark)(-|$)/)) return 'icon';
  if (fn.keys || has(nk, /keydown|keyup|shortcut|keymap|hotkey|roving|(^|-)rove(-|$)|default-key|keyboard|key-binding/)) return 'keyboard';
  if (has(apis, /(^|\|)overlay:/) || has(nk, /popup|popover|tooltip|(^|-)position|placement|(^|-)place(-|$)|(^|-)flip|anchor-rect|overlay|reposition|backdrop|dismiss|light-dismiss/)) return 'popup';
  if (fn.intl || has(nk, /(^|-)(msg|message|messages|locale|translate|translation|pseudo|plural|direction|dir|rtl|bcp47|digit|digits|text|label-text|i18n|t|str|string|localize|lang|language|first-strong)(-|$)|format-(number|date|time|currency|percent|count|quantity|value|duration|bytes|size)|parse-(number|date|time)|sort-label|collator/)) return 'intl';
  if (fn.css_var_count > 0 || has(nk, /theme|token|color|colour|contrast|luminance|palette|density|(^|-)(tone|intent|variant|appearance|size|radius|elevation|shadow|hue|rgb|hsl|hex|srgb|channel|lin)(-|$)/)) return 'theme';
  if (fn.aria || has(nk, /announce|(^|-)say(-|$)|speak|live-region|accessible|aria|a11y|describe|focus-trap|audit|value-text|screen-reader/)) return 'a11y';
  if (has(apis, /(^|\|)(geometry|observe|scroll):/) || has(nk, /measure|layout|resize|(^|-)fit(-|$)|scroll|virtual|viewport|overflow|width|height|rect|bounds|grid-area|column-span|masonry|reduced-motion|motion|animate|animation/)) return 'layout';
  if (fn.events || fn.listens || has(apis, /events:(dispatchEvent|CustomEvent)/) || has(nk, /^(emit|fire|dispatch|notify|send|subscribe|unsubscribe|listen|on)(-|$)|^(click|pointerdown|pointermove|pointerup|focusin|focusout|input|change|wheel|paste|drop|drag)/)) return 'events';
  if (has(apis, /(^|\|)(storage|net|file|clipboard):/) || has(nk, /sort|filter|group|parse|serialize|csv|json|export|import|tree|flatten|(^|-)page|load-more|data|(^|-)row|(^|-)cell|column|aggregate|sum|average|diff|merge|clone|undo|redo|history|state|persist|storage|cache|escape|hash|uuid|id-|range|clamp|round/)) return 'data';
  if (has(apis, /(^|\|)(query|dom|attr|ce):/) || has(nk, /register|define|element|slot|attribute|query|closest|parent|child/)) return 'dom';
  return 'misc';
}

const SYNONYMS = {
  build: 'create', make: 'create', generate: 'create', new: 'create', init: 'create', initialize: 'create', define: 'create', spawn: 'create', mount: 'create', install: 'apply',
  calc: 'compute', calculate: 'compute', count: 'compute', estimate: 'compute', evaluate: 'compute', score: 'compute', diff: 'compute',
  read: 'get', fetch: 'load', find: 'get', lookup: 'get', pick: 'get', collect: 'get', list: 'get', query: 'get', describe: 'format', label: 'get',
  write: 'set', store: 'set', assign: 'set', put: 'set', save: 'set', persist: 'set', register: 'set', add: 'set', remove: 'set', clear: 'set', reset: 'set',
  ensure: 'sync', refresh: 'sync', reconcile: 'sync', mirror: 'sync', reflect: 'sync', bind: 'sync', observe: 'sync', watch: 'sync', subscribe: 'sync', attach: 'sync', detach: 'sync', restore: 'load',
  dispatch: 'emit', fire: 'emit', notify: 'emit', send: 'emit', announce: 'emit', say: 'emit', speak: 'emit', publish: 'emit',
  to: 'format', escape: 'format', sanitize: 'format', normalize: 'resolve', clamp: 'resolve', truncate: 'format', stringify: 'format', serialize: 'format', print: 'format',
  show: 'open', hide: 'close', expand: 'open', collapse: 'close', dismiss: 'close', select: 'set', choose: 'set', activate: 'handle',
  validate: 'compute', check: 'compute', detect: 'resolve', infer: 'resolve', effective: 'resolve', resolved: 'resolve', current: 'get', active: 'get', place: 'apply', position: 'compute', layout: 'compute',
  draw: 'render', paint: 'render', template: 'render', run: 'handle', start: 'handle', stop: 'handle', play: 'handle', undo: 'apply', redo: 'apply', commit: 'apply', move: 'apply',
};
const EVENT_WORDS = new Set(['keydown', 'keyup', 'click', 'dblclick', 'pointerdown', 'pointermove', 'pointerup', 'focusin', 'focusout', 'input', 'change',
  'wheel', 'scroll', 'paste', 'drop', 'drag', 'dragstart', 'dragover', 'dragend', 'resize', 'slotchange', 'contextmenu', 'blur', 'focus', 'press', 'hover', 'leave', 'enter', 'down', 'up', 'touch', 'composition']);
const MATH_NOUNS = /^(luminance|ratio|contrast|hash|distance|delta|angle|percent|ratio|scale|step|steps|ticks|bounds|extent|span|total|sum|average|median|mean|mix|blend|lerp|interpolate)$/;

const camel = (parts) => parts.map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w)).join('');
const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** A rule-4 name (approved verb + object) for a group whose functions share the name key `key`. */
export function proposeName(key, kind) {
  let parts = key.split('-').filter(Boolean).filter((w) => /^[a-z0-9]+$/.test(w));
  if (!parts.length) parts = ['value'];
  const [first] = parts;
  if (APPROVED_VERBS.includes(first)) return camel(parts.length > 1 ? parts : [first, 'value']);
  if (first === 'should') return camel(['is', ...parts.slice(1)]);
  if (EVENT_WORDS.has(first) || /^(keydown|pointer|focus)/.test(first)) return camel(['handle', ...parts]);
  if (SYNONYMS[first]) return camel([SYNONYMS[first], ...(parts.length > 1 ? parts.slice(1) : [first])]);
  if (kind === 'getter') return camel(['get', ...parts]);
  if (MATH_NOUNS.test(first)) return camel(['compute', ...parts]);
  return camel(['get', ...parts]);
}

/** `functions/<area>/<kebab-name>.ts` for a proposed name. */
export const proposedPath = (area, name) => `functions/${area}/${kebab(name)}.ts`;

export { nameKey, words, kebab };
