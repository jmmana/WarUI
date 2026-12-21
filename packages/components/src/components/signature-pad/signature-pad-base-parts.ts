import { nothing, svg, html } from 'lit';
import type { WarSignaturePadStroke, WarSignaturePadTool } from './signature-model.js';
import { getSignaturePadHost } from './signature-pad-host.js';
import { SignaturePadBaseForm } from './signature-pad-base-form.js';

/** Ruling, strokes, tool button, hint, assisted and diagnostics templates of the signature pad. */
export abstract class SignaturePadBaseParts extends SignaturePadBaseForm {
  /** Renders the ruling lines behind the strokes. @exception default-path */
  private ruled() {
    const host = getSignaturePadHost(this);
    if (!host.ruling) return nothing;
    const lines = [];
    for (let y = 25; y < host.padHeight; y += 25)
      lines.push(svg`<line x1="0" y1=${y} x2=${host.padWidth} y2=${y} />`);
    if (host.ruling === 'grid')
      for (let x = 25; x < host.padWidth; x += 25)
        lines.push(svg`<line x1=${x} y1="0" x2=${x} y2=${host.padHeight} />`);
    return svg`<g part="ruling" stroke="currentColor" opacity="0.15">${lines}</g>`;
  }


  /** Returns the strokes to show, limited while a replay runs. @exception default-path */
  private visibleStrokes(): WarSignaturePadStroke[] {
    const host = getSignaturePadHost(this);
    const all = host.current ? [...host.strokes, host.current] : host.strokes;
    if (host.replaying === null) return all;
    let left = host.replaying;
    return all
      .map((s) => {
        const points = s.points.slice(0, Math.max(left, 0));
        left -= s.points.length;
        return { ...s, points };
      })
      .filter((s) => s.points.length);
  }


  /** Renders one toolbar button for a drawing tool. @exception default-path */
  private toolButton(name: string) {
    const host = getSignaturePadHost(this);
    const label = (key: string) => this.text(`signature${key}`);
    const kinds = ['pen', 'eraser', 'line', 'rect', 'ellipse', 'arrow', 'text'];
    const title = name.charAt(0).toUpperCase() + name.slice(1);
    if (kinds.includes(name))
      return html`<button
        type="button"
        aria-pressed=${host.tool === name}
        @click=${() => (host.tool = name as WarSignaturePadTool)}
      >
        ${label(title)}
      </button>`;
    const actions: Record<string, [string, () => void]> = {
      undo: ['Undo', () => this.undo()],
      redo: ['Redo', () => this.redo()],
      clear: [
        host.confirming ? 'ConfirmClear' : 'Clear',
        () => host.requestClear(),
      ],
    };
    const action = actions[name];
    return action
      ? html`<button type="button" data-action=${name} @click=${action[1]}>
          ${label(action[0])}
        </button>`
      : nothing;
  }
}
