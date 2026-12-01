/**
 * Panel header: title, icon, subtitle or a custom slot (DASH-A02-F06).
 *
 * `resolvePanelHeader` is a pure model and uses no DOM. `renderPanelHeader`
 * builds the header with the `Document` it is given and only ever uses
 * `textContent` and attributes, never markup parsing, so titles containing
 * HTML are shown as text.
 *
 * Slot precedence. A custom header (`slotContent` given) replaces the built-in
 * title, icon and subtitle entirely. An empty custom slot renders an empty
 * header and reports a warning. With `showHeader: false` nothing is rendered
 * and the header takes no space.
 *
 * Heading. The title is rendered inside `h1`..`h6` chosen by `headingLevel`
 * (default 2; invalid values fall back to 2). The heading id is
 * `<panel id>-title`.
 *
 * Accessible name (`model.aria`, to be set on the panel element):
 *   - visible built-in header with a title: `aria-labelledby` = title id;
 *   - otherwise, when a title exists (header hidden or custom slot):
 *     `aria-label` = title.
 *
 * Icon. `icon` is an image URL. It is decorative (`alt=""`, `aria-hidden`)
 * unless `iconLabel` is given. If the image fails to load, it is removed so
 * the icon space collapses.
 *
 * Truncation. A long title is cut with an ellipsis and its full text is set
 * as the `title` attribute (tooltip).
 */

export const panelHeadingLevels = [1, 2, 3, 4, 5, 6] as const;
export type PanelHeadingLevel = (typeof panelHeadingLevels)[number];

export interface PanelHeaderOptions {
  id: string;
  title?: string | undefined;
  subtitle?: string | undefined;
  icon?: string | undefined;
  iconLabel?: string | undefined;
  /** Default 2. */
  headingLevel?: number | undefined;
  /** Default true. */
  showHeader?: boolean | undefined;
  /** 'filled' or 'empty' when a custom header slot is provided. */
  headerSlot?: 'filled' | 'empty' | undefined;
}

export interface PanelHeaderModel {
  visible: boolean;
  custom: boolean;
  headingLevel: PanelHeadingLevel;
  titleId: string;
  title: string | undefined;
  subtitle: string | undefined;
  icon: string | undefined;
  iconLabel: string | undefined;
  /** Attributes for the panel element. */
  aria: Readonly<Record<string, string>>;
  warnings: string[];
}

const text = (value: string | undefined): string | undefined =>
  typeof value === 'string' && value !== '' ? value : undefined;

export function resolvePanelHeader(options: PanelHeaderOptions): PanelHeaderModel {
  const visible = options.showHeader !== false;
  const custom = options.headerSlot !== undefined;
  const title = text(options.title);
  const titleId = `${options.id}-title`;
  const aria: Record<string, string> = {};
  if (title !== undefined) {
    if (visible && !custom) aria['aria-labelledby'] = titleId;
    else aria['aria-label'] = title;
  }
  const warnings: string[] = [];
  if (visible && options.headerSlot === 'empty')
    warnings.push(`Panel ${options.id}: custom header slot is empty`);
  return {
    visible,
    custom,
    headingLevel: panelHeadingLevels.find((l) => l === options.headingLevel) ?? 2,
    titleId,
    title,
    subtitle: text(options.subtitle),
    icon: text(options.icon),
    iconLabel: text(options.iconLabel),
    aria,
    warnings,
  };
}

export interface PanelHeaderRenderOptions extends PanelHeaderOptions {
  /** Custom header content. Replaces the built-in fields when provided. */
  slotContent?: readonly Node[] | undefined;
}

export function renderPanelHeader(
  doc: Document,
  options: PanelHeaderRenderOptions,
  warn: (message: string) => void = (message) => console.warn(message),
): { element: HTMLElement | null; model: PanelHeaderModel } {
  const { slotContent, ...rest } = options;
  const model = resolvePanelHeader({
    ...rest,
    headerSlot:
      slotContent === undefined
        ? undefined
        : slotContent.length === 0
          ? 'empty'
          : 'filled',
  });
  for (const message of model.warnings) warn(message);
  if (!model.visible) return { element: null, model };

  const header = doc.createElement('header');
  header.setAttribute('data-panel-header', '');
  header.style.cssText = 'display:flex;align-items:center;gap:.5rem;min-width:0';
  if (slotContent !== undefined) {
    header.append(...slotContent);
    return { element: header, model };
  }

  if (model.icon !== undefined) {
    const img = doc.createElement('img');
    img.src = model.icon;
    img.alt = model.iconLabel ?? '';
    if (model.iconLabel === undefined) img.setAttribute('aria-hidden', 'true');
    img.style.cssText = 'width:1.25rem;height:1.25rem;flex:none';
    img.addEventListener('error', () => img.remove(), { once: true });
    header.append(img);
  }
  if (model.title !== undefined || model.subtitle !== undefined) {
    const block = doc.createElement('div');
    block.style.cssText = 'min-width:0;flex:1';
    if (model.title !== undefined) {
      const heading = doc.createElement(`h${model.headingLevel}`);
      heading.id = model.titleId;
      heading.textContent = model.title;
      heading.title = model.title;
      heading.style.cssText =
        'margin:0;font-size:1rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
      block.append(heading);
    }
    if (model.subtitle !== undefined) {
      const sub = doc.createElement('p');
      sub.textContent = model.subtitle;
      sub.style.cssText = 'margin:0;font-size:.75rem;opacity:.75';
      block.append(sub);
    }
    header.append(block);
  }
  return { element: header, model };
}