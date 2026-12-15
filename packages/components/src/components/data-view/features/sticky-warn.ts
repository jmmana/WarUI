/* eslint-disable */
// @ts-nocheck
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { WarDataViewTemplateResult } from '../types.js';
import { dataViewFeatures as F } from '../features.js';

export function warn(host: any): void {
  const header =
    host.renderRoot.querySelector<HTMLElement>('[part="header"]');
  const footer =
    host.renderRoot.querySelector<HTMLElement>('[part="footer"]');
  const needed = (header?.offsetHeight ?? 0) + (footer?.offsetHeight ?? 0);
  if (needed && host.clientHeight && host.clientHeight < needed)
    console.warn(
      'WarDataView: container is shorter than sticky header plus footer',
    );
}
