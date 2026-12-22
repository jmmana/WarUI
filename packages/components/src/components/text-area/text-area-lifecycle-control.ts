import { createPerfTracker } from './text-area-reliability-helpers.js';
import { render, nothing, html } from 'lit';
import { resolvePortalContainer } from './text-area-framework-helpers.js';
import {
  getShadowActiveElement,
  hasTooltipContent,
} from './text-area-accessibility.js';
import { getMessage } from './text-area-i18n-messages.js';
import { handleClearTooltipTimers } from './text-area-tooltip.js';
import { getEffectiveNonce } from './text-area-theming.js';
import { handleUnbindExternalForm } from './text-area-form-integration.js';
import { handleCancelAsyncValidation } from './text-area-validation-events.js';
import { handleRevokeCreatedObjectUrls } from './text-area-attachments-add.js';
import { renderMentionList } from './text-area-mentions.js';
import {
  renderEmojiPicker,
  renderSnippetsMenu,
} from './text-area-emoji-snippets.js';
import type { WarTextArea } from './war-text-area.js';
import { textAreaInstances } from './text-area-instances.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Pauses incremental updates and animations until `resume()` is called. */
export function handlePause(host: WarTextAreaHost): void {
  host.paused = true;
  host.isIncrementalAnimating = false;
  if (host.incrementalAnimTimer !== undefined) {
    clearTimeout(host.incrementalAnimTimer);
    host.incrementalAnimTimer = undefined;
  }
}

/** Resumes incremental updates and flushes any coalesced pending patch. */
export function handleResume(host: WarTextAreaHost): void {
  host.paused = false;
  if (host.pendingIncrementalPatch) {
    const pending = host.pendingIncrementalPatch;
    host.pendingIncrementalPatch = undefined;
    host.applyIncrementalUpdate(pending);
  }
}

/** Releases all listeners, timers, observers, caches, and restores focus if needed. */
export function handleDestroy(host: WarTextAreaHost): void {
  const activeShadowEl = getShadowActiveElement(host);
  const shouldRestore =
    host.focused ||
    Boolean(activeShadowEl) ||
    host.ownerDocument.activeElement === host;
  const restoreTarget = host.previouslyFocusedElement;
  host.isDestroyedState = true;
  handleCleanupResources(host);
  host.historyEntries = [];
  host.historyIndex = 0;
  host.syntaxCache = undefined;
  host.eventLogEntries = [];
  host.pendingIncrementalPatch = undefined;
  host.lastGoodPreviewNode = undefined;
  host.perfTracker = createPerfTracker();
  if (shouldRestore && restoreTarget && restoreTarget.isConnected) {
    restoreTarget.focus();
  }
}

/** Cleanup resources for the text area. @exception default-path */
export function handleCleanupResources(host: WarTextAreaHost): void {
  closeHostObservers(host);
  host.layoutSyncPendingReasons.clear();
  handleCleanupPortal(host);
  handleCancelAsyncValidation(host);
  closeHostTimers(host);
  host.announceQueue = [];
  handleClearTooltipTimers(host);
  host.ownerDocument.removeEventListener(
    'war-text-area-tooltip-open',
    host.handleGlobalTooltipOpen,
  );
  host.removeEventListener('keydown', host.handleHostKeyDownCapture, true);
  host.removeEventListener(
    'pointerdown',
    host.handleHostPointerDownCapture,
    true,
  );
  host.motionMediaQuery?.removeEventListener?.(
    'change',
    host.handleMotionMediaChange,
  );
  host.motionMediaQuery = undefined;
  host.colorSchemeMediaQuery?.removeEventListener?.(
    'change',
    host.handleColorSchemeMediaChange,
  );
  host.colorSchemeMediaQuery = undefined;
  host.themeMutationObserver?.disconnect();
  host.themeMutationObserver = undefined;
  handleRevokeCreatedObjectUrls(host);
  handleUnbindExternalForm(host);
  host.gutterMirror?.remove();
  host.gutterMirror = undefined;
  host.stopDictation();
  host.stopSpeaking();
}

/** Disconnects the resize, intersection and layout observers. @exception default-path */
function closeHostObservers(host: WarTextAreaHost) {
  textAreaInstances.delete(host as unknown as WarTextArea);
  host.unobserveSharedResize?.();
  host.unobserveSharedResize = undefined;
  host.unobserveSharedIntersection?.();
  host.unobserveSharedIntersection = undefined;
  host.resizeObserver?.disconnect();
  host.resizeObserver = undefined;
  if (host.layoutSyncFrameId !== undefined) {
    host.ownerDocument.defaultView?.cancelAnimationFrame?.(
      host.layoutSyncFrameId
    );
    host.layoutSyncFrameId = undefined;
  }
}

/** Clears the autosave, save-time, copy, announce and animation timers. @exception default-path */
function closeHostTimers(host: WarTextAreaHost) {
  if (host.autosaveTimer !== undefined) {
    clearTimeout(host.autosaveTimer);
    host.autosaveTimer = undefined;
  }
  if (host.saveTimeInterval !== undefined) {
    clearInterval(host.saveTimeInterval);
    host.saveTimeInterval = undefined;
  }
  if (host.copyResetTimer !== undefined) {
    clearTimeout(host.copyResetTimer);
    host.copyResetTimer = undefined;
  }
  if (host.announceTimer !== undefined) {
    clearTimeout(host.announceTimer);
    host.announceTimer = undefined;
  }
  if (host.incrementalAnimTimer !== undefined) {
    clearTimeout(host.incrementalAnimTimer);
    host.incrementalAnimTimer = undefined;
  }
}

/** Cleanup portal for the text area. @exception default-path */
export function handleCleanupPortal(host: WarTextAreaHost): void {
  if (host.portalShadow) {
    render(nothing, host.portalShadow);
  }
  if (host.portalHost) {
    host.portalHost.remove();
  }
  host.portalHost = null;
  host.portalShadow = null;
}

/** Renders the tooltip bubble for the portal, or nothing when it is closed. */
function renderPortalTooltip(textAreaHost: WarTextAreaHost) {
  return textAreaHost.isTooltipOpen && hasTooltipContent(textAreaHost)
    ? html`<div
          part="tooltip"
          id=${textAreaHost.tooltipId}
          role="tooltip"
          class="tooltip"
          @pointerenter=${textAreaHost.handleTooltipPointerEnter}
          @pointerleave=${textAreaHost.handleTooltipPointerLeave}
        >
          ${textAreaHost.tooltip}
        </div>`
    : nothing;
}

/** Creates the portal host and its shadow root on first use, and keeps its prefix and theme current. */
function ensurePortalHost(textAreaHost: WarTextAreaHost): { portalHost: HTMLElement; portalShadow: ShadowRoot } {
  if (!textAreaHost.portalHost || !textAreaHost.portalShadow) {
    const host = textAreaHost.ownerDocument.createElement('div');
    host.setAttribute(
      'data-war-text-area-portal',
      String(textAreaHost.portalInstanceId),
    );
    host.setAttribute('data-tag-prefix', textAreaHost.resolvedTagPrefix);
    host.setAttribute('role', 'region');
    host.setAttribute('aria-label', getMessage(textAreaHost, 'textAreaPortalLabel'), );
    if (textAreaHost.theme && textAreaHost.theme !== 'auto') {
      host.setAttribute('data-theme', textAreaHost.theme);
    }
    const shadow = host.attachShadow({ mode: 'open' }); textAreaHost.portalHost = host; textAreaHost.portalShadow = shadow;
  } else { textAreaHost.portalHost.setAttribute('data-tag-prefix', textAreaHost.resolvedTagPrefix, ); textAreaHost.portalHost.setAttribute('aria-label', getMessage(textAreaHost, 'textAreaPortalLabel'), );
    if (textAreaHost.theme && textAreaHost.theme !== 'auto') { textAreaHost.portalHost.setAttribute('data-theme', textAreaHost.theme);
    } else { textAreaHost.portalHost.removeAttribute('data-theme');
    }
  }
  return { portalHost: textAreaHost.portalHost, portalShadow: textAreaHost.portalShadow };
}

/** Sync portal for the text area. @exception default-path */
export function syncPortal(textAreaHost: WarTextAreaHost): void {
  if (!textAreaHost.isConnected || !textAreaHost.container) { handleCleanupPortal(textAreaHost);
    return;
  }
  const target = resolvePortalContainer( textAreaHost.container, textAreaHost.ownerDocument, );
  if (!target) { handleCleanupPortal(textAreaHost);
    return;
  }
  const mentionTpl = renderMentionList(textAreaHost);
  const emojiTpl = renderEmojiPicker(textAreaHost);
  const snippetsTpl = renderSnippetsMenu(textAreaHost);
  const tooltipTpl = renderPortalTooltip(textAreaHost);
  const hasPopup =
    mentionTpl !== nothing ||
    emojiTpl !== nothing ||
    snippetsTpl !== nothing ||
    tooltipTpl !== nothing;
  if (!hasPopup) { handleCleanupPortal(textAreaHost);
    return;
  }
  const { portalHost, portalShadow } = ensurePortalHost(textAreaHost);
  if (portalHost.parentNode !== target) {
    target.append(portalHost);
  }
  const baseCss = (textAreaHost.constructor as typeof WarTextArea).styles
    .map((s) => ('cssText' in s ? s.cssText : ''))
    .join('\n');
  const tokenOverrides = textAreaHost.getTokens();
  const tokenLines = Object.entries(tokenOverrides)
    .map(([name, val]) => `${name}: ${val};`)
    .join(' ');
  const nonce = getEffectiveNonce(textAreaHost);
  render(
    html`<style nonce=${nonce || nothing}>
          :host { display: block; ${tokenLines} }
          ${baseCss}
        </style>
        <div class="portal-content" dir=${textAreaHost.resolvedDirection}>
          ${mentionTpl}${emojiTpl}${snippetsTpl}${tooltipTpl}
        </div>`, portalShadow,
  );
}
