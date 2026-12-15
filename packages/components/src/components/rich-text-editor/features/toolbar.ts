/**
 * Toolbar: the formatting toolbar, its highlight, font size and value
 * (color, font family) controls. Loaded when `toolbar` is set.
 */
import { html, nothing } from 'lit';
import { blockingMark } from '../rte-commands.js';
import {
  ariaShortcut,
  detectPlatform,
  richTextToolbarLabels,
  type RichTextPaletteEntry,
  type RichTextSizeConfig,
  richTextValueAttr,
} from '../rte-marks.js';
import type { WarRichTextEditorTemplateResult } from '../rte-public.js';
import type { WarRichTextEditor } from '../war-rich-text-editor.js';

/** Keymap entries that toggle the mark of the same name. */
const MARK_COMMANDS = new Set([
  'bold',
  'italic',
  'underline',
  'strike',
  'code',
  'subscript',
  'superscript',
]);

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
      aria-label="Highlight"
      aria-pressed=${state === 'all' ? 'true' : state === 'some' ? 'mixed' : 'false'}
      ?disabled=${!editable}
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${() =>
        c.setHighlight(
          c.host.isMarkActive('highlight') === 'all' ? null : last,
        )}
    >
      Highlight
    </button>
    ${
      multicolor
        ? html`<select
            part="toolbar-select"
            data-command="highlight-color"
            aria-label="Highlight color"
            ?disabled=${!editable}
            @change=${(e: Event) => {
              const v = (e.target as HTMLSelectElement).value;
              c.setHighlight(v === '' ? null : v);
            }}
          >
            <option value="" ?selected=${state === 'none'}>
              No highlight
            </option>
            ${palette.map(
              (p) =>
                html`<option
                  value=${p.color}
                  ?selected=${state !== 'none' && p.color === current}
                >
                  ${p.name}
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
      aria-label="Decrease font size"
      ?disabled=${!editable}
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${step(-1)}
    >
      A-
    </button>
    <select
      part="toolbar-select"
      data-command="fontSize"
      aria-label="Font size"
      data-current=${st.current || nothing}
      ?disabled=${!editable}
      @change=${(e: Event) => {
        const v = (e.target as HTMLSelectElement).value;
        if (v !== '__mixed') c.applySize(v);
        c.focus();
      }}
    >
      <option value="" ?selected=${!st.has && !st.mixed}>Default</option>
      ${
        st.mixed
          ? html`<option value="__mixed" selected disabled>Mixed</option>`
          : nothing
      }
      ${[...sc.presets]
        .sort((a, b) => a - b)
        .map((p) => {
          const v = `${p}${sc.unit}`;
          return html`<option
            value=${v}
            ?selected=${!st.mixed && st.current === v}
          >
            ${p}
          </option>`;
        })}
    </select>
    ${
      allowCustom
        ? html`<input
            type="text"
            inputmode="decimal"
            part="toolbar-input"
            data-command="fontSize-custom"
            aria-label="Custom font size"
            ?disabled=${!editable}
            @change=${(e: Event) => {
              const input = e.target as HTMLInputElement;
              if (c.applySize(input.value)) input.value = '';
            }}
          />`
        : nothing
    }
    <button
      type="button"
      part="toolbar-button"
      data-command="increaseFontSize"
      aria-label="Increase font size"
      ?disabled=${!editable}
      @mousedown=${(e: Event) => e.preventDefault()}
      @click=${step(1)}
    >
      A+
    </button>
    <span class="message" role="alert">${c.valueMessage()}</span>
  </span>`;
}

function renderValue(
  c: ToolbarContext,
  mark: string,
  editable: boolean,
): WarRichTextEditorTemplateResult {
  const label = richTextToolbarLabels[mark] ?? mark;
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
        ${mark === 'fontFamily' ? 'Default' : 'Default color'}
      </option>
      ${
        st.mixed
          ? html`<option value="__mixed" selected disabled>Mixed</option>`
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
    ${
      custom
        ? html`<input
            type="text"
            part="toolbar-input"
            data-command=${`${mark}-custom`}
            aria-label=${`Custom ${label.toLowerCase()}`}
            ?disabled=${!editable}
            @change=${(e: Event) => {
              const input = e.target as HTMLInputElement;
              if (c.applyValue(mark, input.value)) input.value = '';
            }}
          />`
        : nothing
    }
    <span class="message" role="alert">${c.valueMessage()}</span>
  </span>`;
}

export function render(_host: unknown, c: ToolbarContext): WarRichTextEditorTemplateResult | typeof nothing {
  const items = c.host.toolbar;
  if (!items?.length) return nothing;
  const platform = c.host.platform ?? detectPlatform();
  const keymap = c.host.effectiveKeymap;
  const editable = c.host.core.editable;
  return html`<div
    class="toolbar"
    part="toolbar"
    role="toolbar"
    aria-label="Formatting"
  >
    ${items.map((name) => {
      if (name === 'highlight') return renderHighlight(c, editable);
      if (name === 'fontSize') return renderSize(c, editable);
      if (richTextValueAttr[name]) return renderValue(c, name, editable);
      const isMark = MARK_COMMANDS.has(name);
      const state = isMark ? c.host.isMarkActive(name) : 'none';
      const binding = keymap[name];
      const blocker = isMark ? blockingMark(c.host.core.state, name) : null;
      return html`<button
        type="button"
        part="toolbar-button"
        data-command=${name}
        aria-label=${richTextToolbarLabels[name] ?? name}
        aria-pressed=${
          isMark
            ? state === 'all'
              ? 'true'
              : state === 'some'
                ? 'mixed'
                : 'false'
            : nothing
        }
        aria-keyshortcuts=${binding ? ariaShortcut(binding, platform) : nothing}
        ?disabled=${!editable}
        aria-disabled=${blocker ? 'true' : nothing}
        title=${
          blocker
            ? `Not available inside ${richTextToolbarLabels[blocker]?.toLowerCase() ?? blocker}`
            : nothing
        }
        @mousedown=${(e: Event) => e.preventDefault()}
        @click=${() => c.onToolbar(name)}
      >
        ${richTextToolbarLabels[name] ?? name}
      </button>`;
    })}
  </div>`;
}
