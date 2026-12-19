import { type TemplateResult, html, nothing } from 'lit';
import { TreeA11yBase } from './tree-a11y-base.js';
import { treeLocaleDirection } from './tree-intl.js';

/** Live region announcements of the accessibility layer. */
export abstract class TreeA11yLive extends TreeA11yBase {
  /** Queues a message; within the debounce window the last one per category wins. */
  announce(
    key: string,
    vars: Record<string, string | number> = {},
    category = key,
    politeness: 'polite' | 'assertive' = 'polite',
  ): void {
    if (this.g.announcements === false) return;
    this.say(this.msg(key, vars), category, politeness);
  }

  messageFor(key: string): string {
    return this.msg(key);
  }

  say(
    message: string,
    category = 'custom',
    politeness: 'polite' | 'assertive' = 'polite',
  ): void {
    if (this.g.announcements === false) return;
    const api = this.grid.apiState;
    if (api?.batching && category !== 'batch') {
      api.pendingAnnounce = true;
      return;
    }
    let text = message;
    if (text.length > 150) {
      this.warnOnce(
        `long:${category}`,
        `announcement longer than 150 characters (${text.length})`,
      );
      text = text.slice(0, 150);
    }
    this.pending.set(category, { msg: text, politeness });
    clearTimeout(this.timers.get(category));
    this.timers.set(
      category,
      setTimeout(() => this.flush(category), this.g.announcementDebounce ?? 0),
    );
  }

  protected flush(category: string): void {
    const p = this.pending.get(category);
    this.pending.delete(category);
    this.timers.delete(category);
    if (!p) return;
    // clear first so an identical message is announced again
    this.liveText = '';
    this.grid.requestUpdate();
    void this.grid.updateComplete.then(() => {
      this.liveText = p.msg;
      this.politeness = p.politeness as 'polite' | 'assertive';
      this.liveCategory = category;
      this.grid.requestUpdate();
      this.g.onAnnounce?.(p.msg);
      this.fire('announcement', {
        message: p.msg,
        category,
        politeness: p.politeness,
      });
    });
  }

  renderLive(): TemplateResult {
    return html`<div
      class="sr-only"
      data-a11y-live
      role="status"
      aria-live=${this.politeness}
      aria-atomic="true"
      lang=${this.lang}
      dir=${treeLocaleDirection(this.lang)}
      data-category=${this.liveCategory || nothing}
    >
      ${this.liveText}
    </div>`;
  }
}
