/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment */
import { html, nothing } from 'lit';

type Host = Record<string, any>;
export function render(host: Host) {
  const text = host.text;
  return html`<table part="table">
    <caption class="sr">
      ${host.label || text.data}
    </caption>
    <thead>
      <tr>
        <th scope="col">${text.point}</th>
        ${host.model.map(
          (s: any) => html`<th scope="col">${s.name || text.value}</th>`,
        )}
      </tr>
    </thead>
    <tbody>
      ${(host.model[0]?.all ?? []).map(
        (p: any, i: number) =>
          html`<tr aria-current=${i === host.activeIndex ? 'true' : nothing}>
            <th scope="row">
              ${
                p.label ||
                (host.xType === 'time' ? host.formatDate(p.x) : i + 1)
              }
            </th>
            ${host.model.map(
              (s: any) =>
                html`<td>${host.formatValue(s.all[i]?.y ?? null)}</td>`,
            )}
          </tr>`,
      )}
    </tbody>
  </table>`;
}
