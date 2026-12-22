/* The way back out of a drilled chart. */
import { html } from 'lit';
import type { ChartElementHost } from '../chart-element-host.js';

/** The back button and the path of the drilled level. */
export function renderBreadcrumb(host: ChartElementHost, text: ChartElementHost['text']) {
  return html`<nav class="crumbs" part="breadcrumb">
    <button type="button" @click=${() => host.drillUp()}>${text.back}</button>
    <span>${[text.all, ...host.drillPath].join(' / ')}</span>
  </nav>`;
}
