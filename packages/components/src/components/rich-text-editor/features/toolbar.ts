import { renderCustomValueInput, renderSizeControls } from '../rte-toolbar-controls.js';
import { getHeadingPressed } from '../rte-toolbar-headings.js';
import { getToolbarLabel, getToolbarText } from '../rte-toolbar-labels.js';
/**
 * Toolbar: the formatting toolbar, its highlight, font size and value
 * (color, font family) controls. Loaded when `toolbar` is set.
 */
import { html, nothing } from 'lit';
import { blockingMark } from '../rte-commands.js';
import {
  ariaShortcut,
  detectPlatform,
  type RichTextPaletteEntry,
  type RichTextSizeConfig,
  richTextValueAttr,
} from '../rte-marks.js';
import { MARK_COMMANDS } from '../rte-editor-constants.js';
import { getRichTextEditorHost } from '../rte-editor-host.js';
import { createToolbarContext } from '../rte-toolbar-context.js';
import type { WarRichTextEditorTemplateResult } from '../rte-public.js';
import type { WarRichTextEditor } from '../war-rich-text-editor.js';

export { richTextToolbarStyles as styles } from '../rte-toolbar-styles.js';
export { syncToolbarState } from '../rte-toolbar-context.js';

/** What the editor shares with the toolbar: its state and private actions. */
export interface ToolbarContext {
  host: WarRichTextEditor;
  focus(): void;
  highlightConfig(): {
    palette: readonly RichTextPaletteEntry[];
    multicolor: boolean;
  };
  highlightColor(): string;
  lastHighlight(): string;
  setHighlight(color: string | null): void;
  sizeConfig(): RichTextSizeConfig;
  valueState(mark: string): { current: string; mixed: boolean; has: boolean };
  valueEntries(mark: string): { label: string; value: string }[];
  valueMessage(): string;
  applySize(raw: string, user?: boolean): boolean;
  applyValue(mark: string, raw: string | null): boolean;
  onToolbar(name: string): void;
}

function renderHighlight(c: ToolbarContext, editable: boolean): WarRichTextEditorTemplateResult {
  const { palette, multicolor } = c.highlightConfig();
  const state = c.host.isMarkActive('highlight');
  const current = c.highlightColor();
  const last = c.lastHighlight() || palette[0]?.color || '';
  return html`<span class="split" part="toolbar-split">
    <button
      type="button"
      part="toolbar-button"
      data-command="highlight"
      aria-label=${getToolbarText(c.host, 'rteHighlight')}
      aria-pressed=${state === 'all' ? 'true' : state === 'some' ? 'mixed' : 'false'}
      ?disabled=${!editable}
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${() =>
        c.setHighlight(
          c.host.isMarkActive('highlight') === 'all' ? null : last,
        )}
    >
      ${getToolbarText(c.host, 'rteHighlight')}
    </button>
    ${
      multicolor
        ? html`<select
            part="toolbar-select"
            data-command="highlight-color"
            aria-label=${getToolbarText(c.host, 'rteHighlightColor')}
            ?disabled=${!editable}
            @change=${(e: Event) => {
              const v = (e.target as HTMLSelectElement).value;
              c.setHighlight(v === '' ? null : v);
            }}
          >
            <option value="" ?selected=${state === 'none'}>
              ${getToolbarText(c.host, 'rteNoHighlight')}
            </option>
            ${palette.map(
              (p) =>
                html`<option
                  value=${p.color}
                  ?selected=${state !== 'none' && p.color === current}
                >
                  ${getToolbarLabel(c.host, p.name)}
                </option>`,
            )}
          </select>`
        : nothing
    }
  </span>`;
}

function renderSize(c: ToolbarContext, editable: boolean): WarRichTextEditorTemplateResult {
  const sc = c.sizeConfig();
  const st = c.valueState('fontSize');
  const allowCustom = c.host.markOptions?.['fontSize']?.allowCustom !== false;
  const step = (dir: 1 | -1) => (): void => {
    c.host.core.runAsUser('stepFontSize', dir, sc);
    c.focus();
  };
  return html`<span class="split" part="toolbar-split">
    <button
      type="button"
      part="toolbar-button"
      data-command="decreaseFontSize"
      aria-label=${getToolbarText(c.host, 'rteSizeDown')}
      ?disabled=${!editable}
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${step(-1)}
    >
      A-
    </button>
    ${renderSizeControls(c, sc, st, allowCustom, editable)}
    <button
      type="button"
      part="toolbar-button"
      data-command="increaseFontSize"
      aria-label=${getToolbarText(c.host, 'rteSizeUp')}
      ?disabled=${!editable}
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${step(1)}
    >
      A+
    </button>
    <span class="message" role="alert">${c.valueMessage()}</span>
  </span>`;
}

function renderValue(c: ToolbarContext, mark: string, editable: boolean): WarRichTextEditorTemplateResult {
  const label = getToolbarLabel(c.host, mark);
  const entries = c.valueEntries(mark);
  const st = c.valueState(mark);
  const custom =
    (mark === 'textColor' || mark === 'backgroundColor') &&
    c.host.markOptions?.[mark]?.allowCustom === true;
  const known = entries.some((e) => e.value === st.current);
  return html`<span class="split" part="toolbar-split">
    <select
      part="toolbar-select"
      data-command=${mark}
      aria-label=${label}
      data-current=${st.current || nothing}
      ?disabled=${!editable}
      @change=${(e: Event) => {
        const v = (e.target as HTMLSelectElement).value;
        if (v !== '__mixed') c.applyValue(mark, v);
        c.focus();
      }}
    >
      <option value="" ?selected=${!st.has && !st.mixed}>
        ${getToolbarText(c.host, mark === 'fontFamily' ? 'rteDefault' : 'rteDefaultColor')}
      </option>
      ${
        st.mixed
          ? html`<option value="__mixed" selected disabled>${getToolbarText(c.host, 'rteMixed')}</option>`
          : nothing
      }
      ${
        st.has && !st.mixed && !known
          ? html`<option value=${st.current} selected>${st.current}</option>`
          : nothing
      }
      ${entries.map(
        (en) =>
          html`<option
            value=${en.value}
            ?selected=${!st.mixed && st.current === en.value}
          >
            ${en.label}
          </option>`,
      )}
    </select>
    ${renderCustomValueInput(c, mark, label, custom, editable)}
    <span class="message" role="alert">${c.valueMessage()}</span>
  </span>`;
}

/** Renders the button of one mark or block command. */
function renderCommandButton(c: ToolbarContext, name: string, view: ButtonView): WarRichTextEditorTemplateResult {
  const isMark = MARK_COMMANDS.has(name);
  const state = isMark ? c.host.isMarkActive(name) : 'none';
  const binding = view.keymap[name];
  const blocker = isMark ? blockingMark(c.host.core.state, name) : null;
  const label = getToolbarLabel(c.host, name);
  const heading = getHeadingPressed(c.host.core.state, name);
  return html`<button
    type="button"
    part="toolbar-button"
    data-command=${name}
    aria-label=${label}
    aria-pressed=${
      isMark
        ? state === 'all'
          ? 'true'
          : state === 'some'
            ? 'mixed'
            : 'false'
        : (heading ?? nothing)
    }
    aria-keyshortcuts=${binding ? ariaShortcut(binding, view.platform) : nothing}
    ?disabled=${!view.editable}
    aria-disabled=${blocker ? 'true' : nothing}
    title=${
      blocker
        ? getToolbarText(c.host, 'rteUnavailable', { block: getToolbarLabel(c.host, blocker).toLowerCase() })
        : nothing
    }
    @mousedown=${(e: Event) => e.preventDefault()}
    @click=${() => c.onToolbar(name)}
  >
    ${label}
  </button>`;
}

/** What every command button of one render shares. */
interface ButtonView {
  platform: ReturnType<typeof detectPlatform>;
  keymap: Record<string, string>;
  editable: boolean;
}

/** Renders the toolbar of an editor; the context defaults to the editor's own actions. */
export function render(
  host: WarRichTextEditor,
  c: ToolbarContext = createToolbarContext(getRichTextEditorHost(host)),
): WarRichTextEditorTemplateResult | typeof nothing {
  return renderToolbarBar(c);
}

/** Renders one button or control per configured toolbar name. */
function renderToolbarBar(c: ToolbarContext): WarRichTextEditorTemplateResult | typeof nothing {
  const items = c.host.toolbar;
  if (!items?.length) return nothing;
  const platform = c.host.platform ?? detectPlatform();
  const keymap = c.host.effectiveKeymap;
  const editable = c.host.core.editable;
  return html`<div
    class="toolbar"
    part="toolbar"
    role="toolbar"
    aria-label=${getToolbarText(c.host, 'rteFormatting')}
  >
    ${items.map((name) => {
      if (name === 'highlight') return renderHighlight(c, editable);
      if (name === 'fontSize') return renderSize(c, editable);
      if (richTextValueAttr[name]) return renderValue(c, name, editable);
      return renderCommandButton(c, name, { platform, keymap, editable });
    })}
  </div>`;
}
