import { html, nothing } from 'lit';
import { applyValueTemplate } from './slider-model.js';
import { BUILTIN_ICON_PATHS, STROKE_ICONS } from './slider-constants.js';
import type { SliderHost } from './slider-host.js';
import { handleCaptureBoundaryError } from './slider-reliability-ops.js';

/** Executes renderThumbInner for the slider. */
export function renderThumbInner(host: SliderHost, formatted: string) {
  let text = '';
  let iconPath = '';
  let isStroke = false;
  if (typeof host.thumbTemplate === 'function') {
    try {
      text = String(host.thumbTemplate(host.getValue(), formatted) ?? '');
    } catch (err) {
      handleCaptureBoundaryError(host, 'renderer', err);
      text = formatted;
    }
  } else if (typeof host.thumbTemplate === 'string' && host.thumbTemplate) {
    const trimmed = host.thumbTemplate.trim();
    if (trimmed.startsWith('icon:')) {
      const iconName = trimmed.slice(5).trim();
      iconPath = BUILTIN_ICON_PATHS[iconName] ?? '';
      isStroke = STROKE_ICONS.has(iconName);
    } else {
      text = applyValueTemplate(trimmed, {
        value: formatted,
        raw: host.internalRaw,
      });
    }
  } else if (host.showThumbValue) {
    text = formatted;
  }

  const hasInner = Boolean(text || iconPath);
  return {
    hasInner,
    node: html`<span class="thumb-content" aria-hidden="true">
      ${iconPath
        ? html`<svg
            viewBox="0 0 24 24"
            fill=${isStroke ? 'none' : 'currentColor'}
            stroke=${isStroke ? 'currentColor' : 'none'}
            stroke-width=${isStroke ? '2' : '0'}
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d=${iconPath}></path>
          </svg>`
        : text
          ? text
          : nothing}
      <slot name="thumb"></slot>
    </span>`,
  };
}

/** Executes renderEndIcon for the slider. */
export function renderEndIcon(host: SliderHost, icon: string, label: string, partName: 'start-icon' | 'end-icon',) {
  if (!icon) return nothing;
  const path = BUILTIN_ICON_PATHS[icon];
  const altText = label || icon;
  if (path) {
    const isStroke = STROKE_ICONS.has(icon);
    return html`<span
      class="end-icon"
      part=${partName}
      role="img"
      aria-label=${altText}
      ?data-mirror=${host.mirrorIcons}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill=${isStroke ? 'none' : 'currentColor'}
        stroke=${isStroke ? 'currentColor' : 'none'}
        stroke-width=${isStroke ? '2' : '0'}
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d=${path}></path>
      </svg>
    </span>`;
  }
  return html`<span
    class="end-icon"
    part=${partName}
    aria-label=${label || nothing}
    >${icon}</span
  >`;
}
