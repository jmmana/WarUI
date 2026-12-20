import { WarButtonGroup } from './war-button-group.js';
import { type WarButtonGroupBinding, type WarButtonGroupAdapter, createButtonGroupRegistration, type WarButtonGroupItemBinding } from './button-group-framework-bindings.js';

/** Adapts nested or legacy data through caller-supplied read and write functions. */
export function getButtonGroupDataAdapter<TData>(
  read: (data: TData) => WarButtonGroupBinding | undefined,
  write: (data: TData, model: WarButtonGroupBinding) => TData,
): WarButtonGroupAdapter<TData> {
  return {
    toModel: (data) => read(data) ?? {},
    fromModel: (model, previous) => write(previous, model),
  };
}


/** Applies the defined fields of a model to a button group; absent fields are left alone. */
export function applyButtonGroupBinding(
  element: WarButtonGroup,
  model: WarButtonGroupBinding,
): void {
  if (model.label !== undefined) element.label = model.label;
  if (model.mode !== undefined) element.mode = model.mode;
  if (model.orientation !== undefined) element.orientation = model.orientation;
  if (model.variant !== undefined) element.variant = model.variant;
  if (model.tone !== undefined) element.tone = model.tone;
  if (model.appearance !== undefined) element.appearance = model.appearance;
  if (model.size !== undefined) element.size = model.size;
  if (model.disabled !== undefined) element.disabled = model.disabled;
  if (model.readOnly !== undefined) element.readOnly = model.readOnly;
  if (model.controlled !== undefined) element.controlled = model.controlled;
  if (model.clearable !== undefined) element.clearable = model.clearable;

  if (model.items !== undefined) {
    const doc = element.ownerDocument;
    for (const child of [...element.children]) {
      if (child.localName === 'war-button' && !child.hasAttribute('slot')) {
        child.remove();
      }
    }
    for (const item of model.items) {
      const btn = doc.createElement('war-button');
      btn.textContent = item.label;
      if (item.value !== undefined) btn.setAttribute('value', item.value);
      if (item.disabled !== undefined) {
        btn.toggleAttribute('disabled', item.disabled);
      }
      if (item.pressed !== undefined) {
        btn.setAttribute('pressed', String(item.pressed));
      }
      if (item.tooltip !== undefined) btn.setAttribute('tooltip', item.tooltip);
      if (item.badge !== undefined) btn.setAttribute('badge', item.badge);
      element.append(btn);
    }
  }

  if (model.value !== undefined) element.value = model.value;
  if (model.values !== undefined) element.values = [...model.values];
}


/**
 * Mounts a button group into a target container (portal/micro-frontend host)
 * under an optional prefix or custom element registry, and returns a cleanup
 * handle.
 */
export function createButtonGroupMount(
  container: Element,
  model: WarButtonGroupBinding = {},
  options?: { prefix?: string; registry?: CustomElementRegistry },
): { element: WarButtonGroup; destroy: () => void } {
  const tag = createButtonGroupRegistration(options);
  const element = container.ownerDocument.createElement(tag) as WarButtonGroup;
  applyButtonGroupBinding(element, model);
  container.append(element);
  return {
    element,
    destroy: () => element.remove(),
  };
}


const escapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};


const computeEscapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => escapes[char] ?? char);


/**
 * Deterministic server markup for a button group. Readable light DOM and
 * declarative attributes match the upgraded client output without depending on
 * server locale.
 */
export function renderButtonGroupHtml({
  label,
  mode,
  value,
  values,
  orientation,
  variant,
  size,
  disabled = false,
  readOnly = false,
  caption,
  items = [],
  lang,
  dir,
  tag = 'war-button-group',
}: {
  label?: string;
  mode?: WarButtonGroup['mode'];
  value?: string;
  values?: readonly string[];
  orientation?: WarButtonGroup['orientation'];
  variant?: WarButtonGroup['variant'];
  size?: WarButtonGroup['size'];
  disabled?: boolean;
  readOnly?: boolean;
  caption?: string;
  items?: readonly WarButtonGroupItemBinding[];
  lang?: string;
  dir?: 'ltr' | 'rtl';
  tag?: string;
}): string {
  return computeSafeTag(tag, label, mode, value, values, orientation, variant, size, disabled, readOnly, lang, dir, items, caption);
}

/** Computes safe tag for renderButtonGroupHtml. */
function computeSafeTag(tag: string, label: string | undefined, mode: string | undefined, value: string | undefined, values: readonly string[] | undefined, orientation: string | undefined, variant: string | undefined, size: string | undefined, disabled: boolean, readOnly: boolean, lang: string | undefined, dir: string | undefined, items: readonly WarButtonGroupItemBinding[], caption: string | undefined) {
  const safeTag = tag.replace(/[^a-z0-9-]/gi, '') || 'war-button-group';
  const attributes = [
    label !== undefined ? ` label="${computeEscapeHtml(label)}"` : '',
    mode ? ` mode="${computeEscapeHtml(mode)}"` : '',
    value !== undefined ? ` value="${computeEscapeHtml(value)}"` : '',
    values !== undefined && values.length > 0
      ? ` values="${computeEscapeHtml(values.join(','))}"`
      : '',
    orientation ? ` orientation="${computeEscapeHtml(orientation)}"` : '',
    variant ? ` variant="${computeEscapeHtml(variant)}"` : '',
    size ? ` size="${computeEscapeHtml(size)}"` : '',
    disabled ? ' disabled' : '',
    readOnly ? ' readonly' : '',
    lang ? ` lang="${computeEscapeHtml(lang)}"` : '',
    dir ? ` dir="${dir}"` : '',
  ].join('');

  const children = items
    .map((item) => {
      const itemAttrs = [
        item.value !== undefined ? ` value="${computeEscapeHtml(item.value)}"` : '',
        item.disabled ? ' disabled' : '',
        item.pressed !== undefined
          ? ` pressed="${item.pressed ? 'true' : 'false'}"`
          : '',
        item.tooltip !== undefined
          ? ` tooltip="${computeEscapeHtml(item.tooltip)}"`
          : '',
        item.badge !== undefined ? ` badge="${computeEscapeHtml(item.badge)}"` : '',
      ].join('');
      return `<war-button${itemAttrs}>${computeEscapeHtml(item.label)}</war-button>`;
    })
    .join('');

  const captionHtml = caption !== undefined ? `<span slot="caption">${computeEscapeHtml(caption)}</span>` : '';

  return `<${safeTag}${attributes}>${children}${captionHtml}</${safeTag}>`;
}
