import type { WarTourToken } from './tour-model.js';
import { html } from 'lit';
import { getTourHost } from './tour-host.js';
import { WarTourBaseKeyboard } from './tour-base-keyboard.js';

/** Counters, text and token helpers of the tour. */
export abstract class WarTourBaseText extends WarTourBaseKeyboard {
  // ---- rendering -----------------------------------------------------------

  private get counter(): string {
    const visible = this.visibleSteps;
    return this.text('tourCounter', {
      index: this.format(visible.indexOf(this.index) + 1),
      count: this.format(visible.length),
    });
  }
  asText(): string[] {
    const host = getTourHost(this);
    return this.visibleSteps.map((index, position) => {
      const step = this.allSteps[index]!;
      const here = this.opened && index === this.index ? ' (current)' : '';
      return `${this.format(position + 1)}. ${host.fill(step.title)}. ${host.fill(step.text)}${here}`;
    });
  }
  private tokens(tokens: WarTourToken[]) {
    const host = getTourHost(this);
    return tokens.map((token) => {
      const text = host.fill(token.text);
      if (token.kind === 'bold') return html`<strong>${text}</strong>`;
      if (token.kind === 'italic') return html`<em>${text}</em>`;
      if (token.kind === 'code') return html`<code>${text}</code>`;
      if (token.kind === 'link')
        return html`<a
          href=${token.href}
          target=${token.href.startsWith('#') ? '_self' : '_blank'}
          rel="noopener"
          >${text}</a
        >`;
      return text;
    });
  }
}
