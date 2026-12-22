/** Buttons, page box and zoom list; arrows move between the buttons. */
import { html, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { nextRovingIndex } from '../../controllers/roving-tabindex.js';
import type { PdfViewerApi } from './pdf-viewer-api.js';
import { renderIcon, type PdfIcon } from './pdf-viewer-icons.js';
import { ZOOM_STEPS, parseZoom } from './pdf-viewer-zoom.js';

interface ButtonOptions {
  icon: PdfIcon;
  label: string;
  run: () => void;
  disabled?: boolean;
  pressed?: boolean;
  expanded?: boolean;
}

/** One icon button, named for screen readers and on hover. */
function renderButton(
  host: PdfViewerApi,
  options: ButtonOptions,
): TemplateResult {
  const name = host.getText(options.label);
  return html`<button
    type="button"
    class="control"
    part="button"
    tabindex="-1"
    data-name=${options.label}
    aria-label=${name}
    title=${name}
    aria-pressed=${options.pressed ?? nothing}
    aria-expanded=${options.expanded ?? nothing}
    ?disabled=${options.disabled}
    @click=${options.run}
  >
    ${renderIcon(options.icon)}
  </button>`;
}

/** Goes to the typed page, or restores the number. */
function handlePageInput(host: PdfViewerApi, event: Event): void {
  const input = event.target as HTMLInputElement;
  const page = Number.parseInt(input.value, 10);
  if (Number.isFinite(page)) host.goToPage(page);
  input.value = String(host.page);
}

function renderPaging(host: PdfViewerApi, ready: boolean): TemplateResult {
  return html`<div class="group">
    ${renderButton(host, {
      icon: 'previous',
      label: 'pdfViewerPrevious',
      disabled: !ready || host.page <= 1,
      run: () => host.previousPage(),
    })}
    <span class="position" dir="ltr">
      <input
        class="page-input"
        part="page-input"
        inputmode="numeric"
        autocomplete="off"
        aria-label=${host.getText('pdfViewerPage')}
        .value=${live(ready ? String(host.page) : '')}
        ?disabled=${!ready}
        @change=${(event: Event) => handlePageInput(host, event)}
        @focus=${(event: Event) => (event.target as HTMLInputElement).select()}
      />
      <span class="total"
        >${
          ready
            ? host.getText('pdfViewerOfTotal', { total: host.pageCount })
            : ''
        }</span
      >
    </span>
    ${renderButton(host, {
      icon: 'next',
      label: 'pdfViewerNext',
      disabled: !ready || host.page >= host.pageCount,
      run: () => host.nextPage(),
    })}
  </div>`;
}

function renderZoomSelect(host: PdfViewerApi, ready: boolean): TemplateResult {
  const value = String(host.zoom);
  const listed =
    typeof host.zoom !== 'number' || ZOOM_STEPS.includes(host.zoom);
  const option = (id: string, text: string) =>
    html`<option value=${id} ?selected=${id === value}>${text}</option>`;
  const percent = new Intl.NumberFormat(host.locale, { style: 'percent' });
  return html`<select
    class="zoom-select"
    part="zoom-select"
    aria-label=${host.getText('pdfViewerZoom')}
    ?disabled=${!ready}
    .value=${live(value)}
    @change=${(event: Event) =>
      host.setZoom(parseZoom((event.target as HTMLSelectElement).value))}
  >
    ${option('fit-width', host.getText('pdfViewerFitWidth'))}
    ${option('fit-page', host.getText('pdfViewerFitPage'))}
    ${listed ? nothing : option(value, percent.format(Number(value) / 100))}
    ${ZOOM_STEPS.map((step) => option(String(step), percent.format(step / 100)))}
  </select>`;
}

function renderZoom(host: PdfViewerApi, ready: boolean): TemplateResult {
  return html`<div class="group">
    ${renderButton(host, {
      icon: 'zoomOut',
      label: 'pdfViewerZoomOut',
      disabled: !ready || host.zoomPercent <= host.minZoom,
      run: () => host.zoomOut(),
    })}
    ${renderZoomSelect(host, ready)}
    ${renderButton(host, {
      icon: 'zoomIn',
      label: 'pdfViewerZoomIn',
      disabled: !ready || host.zoomPercent >= host.maxZoom,
      run: () => host.zoomIn(),
    })}
  </div>`;
}

function renderActions(host: PdfViewerApi, ready: boolean): TemplateResult {
  const disabled = !ready;
  return html`<div class="group">
    ${
      host.disableSearch
        ? nothing
        : renderButton(host, {
            icon: 'search',
            label: 'pdfViewerSearch',
            disabled,
            expanded: host.isSearchOpen,
            run: () =>
              host.isSearchOpen ? host.closeSearch() : void host.openSearch(),
          })
    }
    ${renderButton(host, {
      icon: 'rotate',
      label: 'pdfViewerRotate',
      disabled,
      run: () => host.rotate(),
    })}
    ${
      host.disableDownload
        ? nothing
        : renderButton(host, {
            icon: 'download',
            label: 'pdfViewerDownload',
            disabled,
            run: () => void host.download(),
          })
    }
    ${
      host.disablePrint
        ? nothing
        : renderButton(host, {
            icon: 'print',
            label: 'pdfViewerPrint',
            disabled: disabled || !!host.printing,
            run: () => void host.print(),
          })
    }
  </div>`;
}

/** The buttons that can be focused now, in reading order. */
function getButtons(bar: Element): HTMLButtonElement[] {
  return [...bar.querySelectorAll<HTMLButtonElement>('button.control')].filter(
    (button) => !button.disabled,
  );
}

/** Leaves exactly one button in the tab order. */
export function syncTabStop(bar: Element, wanted?: Element): void {
  const buttons = getButtons(bar);
  const stop =
    buttons.find((button) => button === wanted) ??
    buttons.find((button) => button.tabIndex === 0) ??
    buttons[0];
  for (const button of bar.querySelectorAll<HTMLButtonElement>(
    'button.control',
  ))
    button.tabIndex = button === stop ? 0 : -1;
}

function handleToolbarKey(host: PdfViewerApi, event: KeyboardEvent): void {
  const bar = event.currentTarget as Element;
  const buttons = getButtons(bar);
  const index = buttons.indexOf(event.target as HTMLButtonElement);
  if (index < 0 || !/^(ArrowLeft|ArrowRight|Home|End)$/.test(event.key)) return;
  const next = nextRovingIndex(index, event.key, {
    count: buttons.length,
    columns: buttons.length,
    wrap: true,
    rtl: host.isRtl,
    isEnabled: () => true,
  });
  event.preventDefault();
  event.stopPropagation();
  syncTabStop(bar, buttons[next]);
  buttons[next]?.focus();
}

/** Renders every control of the toolbar. */
export function renderToolbar(host: PdfViewerApi): TemplateResult {
  const ready = host.viewerState === 'ready';
  // The enabled buttons are known after this render.
  void host.updateComplete.then(() => {
    const bar = host.renderRoot.querySelector('[role=toolbar]');
    if (bar) syncTabStop(bar);
  });
  return html`<div
    class="toolbar"
    part="toolbar"
    role="toolbar"
    aria-label=${host.getText('pdfViewerToolbar')}
    @keydown=${(event: KeyboardEvent) => handleToolbarKey(host, event)}
    @focusin=${(event: FocusEvent) =>
      syncTabStop(event.currentTarget as Element, event.target as Element)}
  >
    <slot name="toolbar-start"></slot>
    <div class="group">
      ${renderButton(host, {
        icon: 'sidebar',
        label: 'pdfViewerSidebar',
        disabled: !ready,
        expanded: !!host.sidebar,
        run: () => (host.sidebar = host.sidebar ? '' : 'thumbnails'),
      })}
    </div>
    ${renderPaging(host, ready)} ${renderZoom(host, ready)}
    ${renderActions(host, ready)}
    <slot name="toolbar-end"></slot>
  </div>`;
}
