import type { WarButton } from '../../components/button/war-button.js';
import { getButtonBase } from './get-button-base.js';

/** Points `aria-describedby` at every rendered part marked `data-describes`, in order. */
export function syncDescribedBy(host: WarButton): void {
  const ids = [
    ...(host.renderRoot?.querySelectorAll<HTMLElement>('[data-describes]') ??
      []),
  ]
    .sort((a, b) => +a.dataset['describes']! - +b.dataset['describes']!)
    .map((part) => part.id)
    .join(' ');
  const base = getButtonBase(host);
  if (!base) return;
  if (ids) base.setAttribute('aria-describedby', ids);
  else base.removeAttribute('aria-describedby');
}
