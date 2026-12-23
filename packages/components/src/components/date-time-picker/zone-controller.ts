import { type TemplateResult, nothing, html } from 'lit';
import { formatOffset, type ZoneOption } from './zones.js';
import { ZoneControllerWall } from './zone-controller-wall.js';


/** Zone behaviour of the date-time picker, kept out of the main component file. */
export class ZoneController extends ZoneControllerWall {
  /** Renders the offset label of the display zone. */
  protected renderOffsetLabel(instant: number, zone: string): TemplateResult | typeof nothing {
    const host = this.host;
    return host.showOffsetLabel
      ? html`<span part="offset-label" dir="ltr" data-zone=${zone}
          >${formatOffset(
            this.offsetAt(instant, zone),
            host.offsetLabelFormat ?? 'short',
            host.offsetLabelRounding ?? 'round',
          )}</span
        >`
      : nothing;
  }

  /** Groups the zone options by their group name. */
  protected groupZoneOptions(): Map<string, ZoneOption[]> {
    const host = this.host;
    const groups = new Map<string, ZoneOption[]>();
    if (host.showZoneSelector)
      for (const o of this.options()) {
        const list = groups.get(o.group) ?? [];
        list.push(o);
        groups.set(o.group, list);
      }
    return groups;
  }

  /** The offset label and the optional zone selector. */
  render(): TemplateResult | typeof nothing {
    const host = this.host;
    if (!host.showOffsetLabel && !host.showZoneSelector) return nothing;
    const instant = host.zoneInstant() ?? 0;
    const zone = this.displayZone();
    const label = this.renderOffsetLabel(instant, zone);
    const groups = this.groupZoneOptions();
    const option = (o: ZoneOption) =>
      html`<option value=${o.id} ?selected=${o.id === zone}>
        ${o.label}
      </option>`;
    const selector = host.showZoneSelector
      ? html`${
            host.zoneSearch
              ? html`<input
                  part="zone-search"
                  type="search"
                  aria-label="Search time zones"
                  @input=${(e: Event) => {
                    this.query = (e.target as HTMLInputElement).value;
                    host.requestUpdate();
                  }}
                />`
              : nothing
          }
          <select
            part="zone-select"
            aria-label="Time zone"
            @change=${(e: Event) =>
              this.select((e.target as HTMLSelectElement).value)}
          >
            ${[...groups].map(([group, list]) =>
              group === ''
                ? list.map(option)
                : html`<optgroup label=${group}>${list.map(option)}</optgroup>`,
            )}
          </select>`
      : nothing;
    return html`<div part="zone-extras">${label}${selector}</div>`;
  }
}
