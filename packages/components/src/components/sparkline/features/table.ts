/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment */
import { css, html, nothing } from 'lit';

export const styles = css`
  table {
    border-collapse: collapse;
    font-size: 0.75em;
  }
  th,
  td {
    border: 1px solid var(--war-color-border-subtle);
    padding: 0 0.375rem;
    text-align: start;
  }
`;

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
