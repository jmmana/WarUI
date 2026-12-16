import { html } from 'lit';
import type { WarTimelineItem } from '../timeline-core.js';

interface Host {
  text: Record<string, string>;
  describe(): string;
  iso(value: string): string;
  formatDate(value: number): string;
}

/** Data table: the same items as an accessible table. */
export function render(host: Host, items: WarTimelineItem[]) {
  const t = host.text;
  return html`<table part="table">
    <caption>
      ${host.describe()}
    </caption>
    <thead>
      <tr>
        <th>${t.title}</th>
        <th>${t.date}</th>
        <th>${t.end}</th>
        <th>${t.type}</th>
        <th>${t.group}</th>
      </tr>
    </thead>
    <tbody>
      ${items.map(
        (i) =>
          html`<tr>
            <td>${host.iso(i.title)}</td>
            <td>${host.formatDate(i.start)}</td>
            <td>${i.end === undefined ? '' : host.formatDate(i.end)}</td>
            <td>${i.source.type}</td>
            <td>${i.source.group}</td>
          </tr>`,
      )}
    </tbody>
  </table>`;
}
