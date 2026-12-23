import { normalizeDiagramTheme } from '@warlockcode/warui-core/diagram/theme';
import { DiagramBaseConnectorSelection } from './diagram-base-connector-selection.js';
import { getDiagramHost } from './diagram-host.js';

let warnedTheme = false;

export class DiagramBaseDiagnostics extends DiagramBaseConnectorSelection {
  private applyTheme(): void {
    const host = getDiagramHost(this);
    const { theme, known } = normalizeDiagramTheme(host.theme);
    if (!known && !warnedTheme) {
      warnedTheme = true;
      console.warn(`war-diagram: unknown theme "${String(host.theme)}", using light.`);
    }
    const previous = this.getAttribute('data-war-theme') ?? 'auto';
    if (theme === 'auto') this.removeAttribute('data-war-theme');
    else this.setAttribute('data-war-theme', theme);
    if (previous !== theme && this.hasUpdated)
      this.emit('theme-change', { theme, previous });
  }
}
