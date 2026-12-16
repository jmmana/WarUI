// Platform vocabulary: turns the raw facts of one function (property names, globals, strings, calls)
// into tags such as form:setFormValue, dom:getBoundingClientRect, key:ArrowDown, aria:aria-selected.
// The tag set is the function's "API fingerprint".

const FAMILIES = {
  form: ['attachInternals', 'setFormValue', 'setValidity', 'checkValidity', 'reportValidity', 'validity', 'validationMessage',
    'willValidate', 'formResetCallback', 'formDisabledCallback', 'formStateRestoreCallback', 'formAssociatedCallback',
    'labels', 'FormData', 'requestSubmit', 'setCustomValidity', 'internals', '_internals', '#internals', 'formAssociated'],
  observe: ['ResizeObserver', 'IntersectionObserver', 'MutationObserver', 'PerformanceObserver'],
  timing: ['requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval',
    'queueMicrotask', 'requestIdleCallback', 'cancelIdleCallback'],
  geometry: ['getBoundingClientRect', 'getClientRects', 'offsetWidth', 'offsetHeight', 'offsetTop', 'offsetLeft', 'clientWidth',
    'clientHeight', 'scrollWidth', 'scrollHeight', 'innerWidth', 'innerHeight', 'visualViewport', 'devicePixelRatio', 'DOMRect'],
  scroll: ['scrollIntoView', 'scrollTo', 'scrollBy', 'scrollTop', 'scrollLeft', 'scrollend'],
  focus: ['focus', 'blur', 'activeElement', 'tabIndex', 'delegatesFocus', 'inert', 'focusVisible', 'tabindex'],
  query: ['querySelector', 'querySelectorAll', 'assignedElements', 'assignedNodes', 'assignedSlot', 'closest', 'getRootNode',
    'composedPath', 'elementFromPoint', 'elementsFromPoint', 'shadowRoot', 'renderRoot', 'getElementById'],
  attr: ['setAttribute', 'removeAttribute', 'toggleAttribute', 'getAttribute', 'hasAttribute', 'dataset', 'classList'],
  style: ['getComputedStyle', 'setProperty', 'getPropertyValue', 'removeProperty', 'adoptedStyleSheets', 'CSSStyleSheet',
    'replaceSync', 'insertRule', 'CSS'],
  media: ['matchMedia'],
  events: ['addEventListener', 'removeEventListener', 'dispatchEvent', 'CustomEvent', 'stopPropagation', 'stopImmediatePropagation',
    'AbortController', 'preventDefault'],
  pointer: ['setPointerCapture', 'releasePointerCapture', 'hasPointerCapture', 'pointerId', 'clientX', 'clientY', 'pageX', 'pageY',
    'pointerType', 'touches', 'changedTouches', 'buttons', 'movementX', 'movementY', 'deltaY', 'deltaX', 'wheelDelta'],
  overlay: ['showPopover', 'hidePopover', 'togglePopover', 'showModal', 'computePosition', 'autoUpdate', 'popover', 'anchorName', 'positionAnchor'],
  anim: ['animate', 'getAnimations', 'Animation', 'KeyframeEffect', 'startViewTransition'],
  clipboard: ['clipboard', 'writeText', 'readText', 'execCommand', 'ClipboardItem'],
  storage: ['localStorage', 'sessionStorage', 'indexedDB'],
  net: ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'Response', 'Request', 'Headers'],
  file: ['FileReader', 'Blob', 'createObjectURL', 'revokeObjectURL', 'DataTransfer', 'dataTransfer', 'File', 'FileList'],
  canvas: ['getContext', 'toDataURL', 'toBlob', 'Path2D', 'drawImage', 'fillRect', 'OffscreenCanvas', 'getImageData', 'putImageData'],
  svg: ['createElementNS', 'getTotalLength', 'getPointAtLength', 'getBBox', 'getScreenCTM'],
  selection: ['getSelection', 'createRange', 'setSelectionRange', 'selectionStart', 'selectionEnd', 'setRangeText', 'Range', 'Selection'],
  dom: ['createElement', 'createTextNode', 'appendChild', 'replaceChildren', 'insertBefore', 'cloneNode', 'innerHTML', 'textContent',
    'createTreeWalker', 'TreeWalker', 'NodeFilter', 'importNode', 'DOMParser', 'createDocumentFragment', 'isConnected'],
  worker: ['Worker', 'postMessage', 'MessageChannel', 'BroadcastChannel'],
  crypto: ['randomUUID', 'getRandomValues'],
  ce: ['customElements', 'whenDefined'],
  lit: ['requestUpdate', 'updateComplete', 'hasUpdated'],
  nav: ['pushState', 'replaceState', 'location', 'history'],
  fullscreen: ['requestFullscreen', 'exitFullscreen', 'fullscreenElement'],
  device: ['vibrate', 'share', 'speechSynthesis', 'SpeechSynthesisUtterance', 'mediaDevices', 'geolocation'],
  mediael: ['currentTime', 'playbackRate', 'HTMLMediaElement', 'canPlayType'],
  console: ['console'],
  intl: ['Intl', 'NumberFormat', 'DateTimeFormat', 'PluralRules', 'Collator', 'RelativeTimeFormat', 'ListFormat', 'Segmenter',
    'DisplayNames', 'toLocaleString', 'toLocaleDateString', 'toLocaleTimeString', 'localeCompare', 'languages', 'language', 'resolvedOptions'],
};
const LOOKUP = new Map();
for (const [fam, names] of Object.entries(FAMILIES)) for (const n of names) if (!LOOKUP.has(n)) LOOKUP.set(n, fam);

export const KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', 'Enter', 'Escape',
  'Esc', 'Tab', 'Backspace', 'Delete', ' ', 'Space', 'Spacebar', 'F2', 'F10', 'ContextMenu', 'Up', 'Down', 'Left', 'Right']);

/** this.<prop> names that say what a function is about (form value, appearance, state). */
const THIS_SIGNAL = new Set(['name', 'value', 'defaultValue', 'disabled', 'required', 'readonly', 'readOnly', 'checked', 'indeterminate',
  'size', 'variant', 'color', 'intent', 'appearance', 'density', 'shape', 'tone', 'status', 'severity', 'loading', 'open', 'expanded',
  'selected', 'placement', 'locale', 'lang', 'dir', 'label', 'placeholder', 'invalid', 'error', 'errorMessage', 'helperText',
  'min', 'max', 'step', 'orientation', 'multiple', 'icon', 'theme', 'messages', 'strings', 'texts']);

/** Returns the fields that go into the function record. */
export function tagsOf(f, name) {
  const api = new Set();
  const add = (n) => { const fam = LOOKUP.get(n); if (fam) api.add(`${fam}:${n}`); };
  f.props.forEach(add); f.globals.forEach(add);
  f.calls.forEach((c) => { const n = c.replace(/^(this\.|\.|new )/, ''); add(n); });
  for (const s of f.strings) {
    if (/prefers-reduced-motion/.test(s)) api.add('media:reduced-motion');
    if (/prefers-color-scheme/.test(s)) api.add('media:color-scheme');
    if (/<svg[\s>]/.test(s)) api.add('svg:inline-svg');
    if (/:focus-visible/.test(s)) api.add('focus:focus-visible');
  }
  const keys = [...f.strings].filter((s) => KEYS.has(s)).map((s) => (s === ' ' ? 'Space' : s));
  if (f.props.has('key') || f.props.has('code')) api.add('key:event.key');
  const aria = new Set();
  for (const s of f.strings) for (const m of s.matchAll(/\baria-[a-z]+/g)) aria.add(m[0]);
  for (const p of f.props) if (/^aria[A-Z]/.test(p)) aria.add('aria-' + p.slice(4).toLowerCase());
  if ([...f.strings].some((s) => /\brole=/.test(s) || s === 'role') || f.props.has('role')) aria.add('role');
  const cssVars = new Set();
  for (const s of f.strings) for (const m of s.matchAll(/--[a-z][a-z0-9-]*[a-z0-9]/g)) cssVars.add(m[0]);
  const intl = [...api].filter((t) => t.startsWith('intl:')).map((t) => t.slice(5));
  const thisSig = [...f.thisProps].filter((p) => THIS_SIGNAL.has(p.replace(/^#|^_/, '')));
  return {
    apis: [...api].sort().join('|'),
    keys: [...new Set(keys)].sort().join('|'),
    aria: [...aria].sort().join('|'),
    css_vars: [...cssVars].sort().slice(0, 30).join('|'),
    css_var_count: cssVars.size,
    events: [...f.emitted].sort().join('|'),
    listens: [...f.listened].sort().slice(0, 20).join('|'),
    intl: intl.sort().join('|'),
    this_props: thisSig.sort().join('|'),
    svg_paths: [...f.strings].filter((s) => /<path\b|\bd="M/.test(s)).length,
  };
}
