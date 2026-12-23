// Name normalization shared by the clustering steps: strips class prefixes, '#', '_', handler
// prefixes (handle/on), the component's own name words, and folds common synonyms, so that
// handleKeydown, onKeyDown, #handleKey and #onKey all become "keydown".
const SYN = new Map(Object.entries({
  keyboard: 'keydown', key: 'keydown', keypress: 'keydown', keydown: 'keydown', keyup: 'keyup',
  clicked: 'click', tap: 'click', pressed: 'press', mousedown: 'pointerdown', touchstart: 'pointerdown',
  mousemove: 'pointermove', touchmove: 'pointermove', mouseup: 'pointerup', touchend: 'pointerup',
  focusin: 'focusin', focusout: 'focusout', colour: 'color', localize: 'msg', translate: 'msg',
  dispose: 'destroy', teardown: 'destroy', cleanup: 'destroy',
}));
const JOIN = [['key', 'down', 'keydown'], ['key', 'up', 'keyup'], ['pointer', 'down', 'pointerdown'], ['pointer', 'move', 'pointermove'],
  ['pointer', 'up', 'pointerup'], ['focus', 'in', 'focusin'], ['focus', 'out', 'focusout'], ['mouse', 'down', 'pointerdown'],
  ['mouse', 'move', 'pointermove'], ['mouse', 'up', 'pointerup'], ['touch', 'start', 'pointerdown'], ['touch', 'move', 'pointermove'],
  ['touch', 'end', 'pointerup'], ['slot', 'change', 'slotchange'], ['form', 'value', 'formvalue']];

export const shortName = (n) => n.split('.').pop().replace(/^static /, '').replace(/^[#_]+/, '');

export function words(name) {
  return shortName(name)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^A-Za-z0-9]+/).filter(Boolean).map((w) => w.toLowerCase());
}

export function nameKey(name, dir) {
  let w = words(name);
  const own = new Set(String(dir).split('-').concat([String(dir).replace(/-/g, ''), 'war']));
  // drop handler prefixes
  while (w.length > 1 && ['handle', 'on', 'do', 'internal', 'private'].includes(w[0])) w = w.slice(1);
  const stripped = w.filter((x) => !own.has(x));
  if (stripped.length) w = stripped;
  const out = [];
  for (let i = 0; i < w.length; i++) {
    const j = JOIN.find(([a, b]) => w[i] === a && w[i + 1] === b);
    if (j) { out.push(j[2]); i++; continue; }
    let x = SYN.get(w[i]) ?? w[i];
    if (x.length > 4 && x.endsWith('s') && !x.endsWith('ss') && !x.endsWith('us')) x = x.slice(0, -1);
    out.push(x);
  }
  return out.join('-');
}

/** Names that mean nothing on their own (lifecycle hooks, plumbing); never grouped by name alone. */
export const AMBIGUOUS = new Set(['constructor', 'render', 'updated', 'will-update', 'connected-callback', 'disconnected-callback',
  'first-updated', 'load', 'run', 'apply', 'get', 'set', 'update', 'value', 'init', 'create', 'build', 'handle', 'call', 'process',
  'to-attribute', 'from-attribute', 'default', 'anonymous', 'fn', 'cb', 'callback', 'listener', 'handler', 'next', 'prev', 'item',
  'items', 'data', 'state', 'start', 'stop', 'end', 'add', 'remove', 'read', 'write', 'list', 'find', 'has', 'is', 'make', 'resolve',
  'compute', 'check', 'sync', 'refresh', 'reset', 'clear', 'open', 'close', 'show', 'hide', 'toggle', 'select', 'move', 'step', 'map',
  'parse', 'format', 'text', 'label', 'key', 'id', 'name', 'type', 'kind', 'mode', 'options', 'option', 'config', 'setup', 'factory',
  'register', 'unregister', 'emit', 'fire', 'dispatch', 'notify', 'on', 'off', 'entry', 'entries', 'keys', 'values', 'size', 'count',
  'length', 'context', 'host', 'element', 'el', 'node', 'target', 'source', 'result', 'input', 'output', 'click', 'change', 'keydown',
  'pointerdown', 'pointermove', 'pointerup', 'focus', 'blur', 'scroll', 'resize', 'commit', 'save', 'restore', 'cancel', 'confirm',
  'request', 'response', 'fetch', 'tick', 'frame', 'schedule', 'flush', 'measure', 'layout', 'draw', 'paint', 'mount', 'unmount',
  'attach', 'detach', 'destroy', 'run-feature', 'feature', 'static', 'template', 'html', 'css', 'style', 'styles', 'class', 'classes',
  'part', 'parts', 'slot', 'slots', 'row', 'rows', 'cell', 'cells', 'col', 'column', 'columns', 'group', 'groups', 'event', 'detail',
  'diff', 'merge', 'clone', 'copy', 'equal', 'compare', 'sort', 'filter', 'search', 'query', 'match', 'test', 'validate', 'normalize',
  'serialize', 'deserialize', 'to-json', 'from-json', 'to-string', 'snapshot', 'describe', 'report', 'log', 'warn', 'error', 'debug']);
