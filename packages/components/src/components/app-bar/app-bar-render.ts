import { html, nothing } from 'lit';
import type { AppBarHost } from './app-bar-host.js';

/** Executes renderCrumbs for WarAppBar. */
export function renderCrumbs(host: AppBarHost): unknown {
  return host.renderFeature('crumbs');
}

/** Resolves the ARIA landmark role for the app bar based on nesting and position. */
function resolveAppBarLandmark(host: AppBarHost): string {
  const landmark =
    host.landmark === 'auto'
      ? host.closest('article, aside, main, nav, section')
        ? 'none'
        : host.position === 'bottom'
          ? 'navigation'
          : 'banner'
      : host.landmark;
  return landmark;
}

/** Renders the dismissible announcement banner inside the app bar header. */
function renderAnnouncementBanner(host: AppBarHost): unknown {
  return (
        host.announcement && !host.isDismissed
          ? html`<div
              part="announcement"
              role="status"
              data-severity=${host.announcementVariant}
            >
              <span>${host.announcement}</span>
              ${
                host.dismissibleAnnouncement
                  ? html`<button
                      type="button"
                      aria-label=${host.getText('appBarDismiss')}
                      @click=${() => {
                        host.isDismissed = true;
                        host.emitValue('announcement-dismiss', undefined);
                      }}
                    >
                      ×
                    </button>`
                  : nothing
              }
            </div>`
          : nothing
      );
}

/** Renders the inner start, center, and end zones or the contextual selection bar. */
function renderInnerZones(host: AppBarHost, collapsedNav: boolean): unknown {
  return html`
      <div
        part="inner"
        role=${host.toolbarNavigation ? 'toolbar' : nothing}
        ?data-has-nav=${!collapsedNav && !!host.items?.length}
      >
        ${
          host.selectionMode
            ? html`<div class="zone" data-zone="start">
                  <button
                    type="button"
                    aria-label=${host.getText('appBarClearSelection')}
                    @click=${() => host.emitValue('selection-clear', undefined)}
                  >
                    <slot name="close-icon">×</slot>
                  </button>
                  <strong>${host.getSelectionText()}</strong>
                </div>
                <div class="zone" data-zone="center"></div>
                <div class="zone" data-zone="end">
                  <slot name="selection-actions"></slot>
                </div>`
            : html`<div class="zone" data-zone="start">
                  ${host.renderStart()}
                </div>
                <div class="zone" data-zone="center">
                  <slot name="center"></slot>
                  ${collapsedNav ? nothing : host.renderNav()}
                </div>
                <div class="zone" data-zone="end">
                  ${host.renderSearch()} ${host.renderEnd()}
                  <slot name="end"></slot>
                </div>`
        }
      </div>
`;
}

/** Renders the loading progress bar and scroll progress indicator. */
function renderProgressIndicators(host: AppBarHost): unknown {
  return html`
      ${
        host.loading
          ? html`<span
              part="progress"
              role="progressbar"
              aria-label=${host.getText('appBarLoading')}
              aria-valuenow=${host.loadingProgress ?? nothing}
              ?data-indeterminate=${host.loadingProgress === undefined}
              style=${
                host.loadingProgress === undefined
                  ? nothing
                  : `transform:scaleX(${Math.min(100, Math.max(0, host.loadingProgress)) / 100})`
              }
            ></span>`
          : nothing
      }
      ${
        host.showScrollProgress
          ? html`<span
              part="scroll-progress"
              style=${`transform:scaleX(${host.progress})`}
            ></span>`
          : nothing
      }
`;
}

/** Renders the mobile navigation drawer dialog when open. */
function renderMobileDrawer(host: AppBarHost): unknown {
  return (
      host.isDrawer
        ? html`<dialog
            part="drawer"
            aria-label=${host.getText('appBarNavigation')}
            @close=${() => (host.isDrawer = false)}
            @click=${(e: Event) => {
              if (e.target === e.currentTarget) host.isDrawer = false;
            }}
          >
            <button type="button" @click=${() => (host.isDrawer = false)}>
              ${host.getText('appBarClose')}
            </button>
            ${host.getDrawerList(host.getClean(host.items))}
          </dialog>`
        : nothing
    );
}

/** Executes render for WarAppBar. */
export function render(host: AppBarHost): unknown {
  const landmark = resolveAppBarLandmark(host);
  const collapsedNav =
    host.isNarrow &&
    host.menuButton !== 'never' &&
    host.overflowBehavior !== 'scroll';
  return html`${
      host.skipLinkHref
        ? html`<a part="skip" href=${host.skipLinkHref}
            >${host.getText('appBarSkip')}</a
          >`
        : nothing
    }
    <header
      part="base"
      role=${landmark === 'none' ? nothing : landmark}
      aria-label=${host.label || nothing}
      data-testid=${host.testId || nothing}
      data-surface=${host.surface}
      data-density=${host.density}
      data-variant=${host.variant}
      data-divider=${host.divider}
      data-elevation=${host.elevation}
      data-bottom-layout=${host.bottomLayout}
      ?data-elevate=${host.elevateOnScroll}
      ?data-glass=${host.glassOnScroll}
      ?data-scrolled=${host.isScrolled}
      ?data-shrunk=${host.isScrolled}
      ?data-selection=${host.selectionMode}
      @keydown=${host.handleKey}
      @focusin=${(e: Event) => {
        host.isAway = false;
        const target = e.composedPath()[0] as HTMLElement;
        if (host.toolbarNavigation && host.getToolbarItems().includes(target))
          host.applyRove(target);
      }}
    >
      ${renderAnnouncementBanner(host)}
      <div part="row"><slot name="top-bar"></slot></div>
      ${renderInnerZones(host, collapsedNav)}
      ${host.renderCrumbs()}
      <div part="row"><slot name="bottom-bar"></slot></div>
      ${renderProgressIndicators(host)}
    </header>
    ${renderMobileDrawer(host)}
    <span part="live" aria-live="polite"></span>`;
}
