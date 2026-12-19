import type {
  WarInputGroupSuggestion,
  WarInputGroupToggle,
} from './input-group-model.js';
import { getInputGroupHost } from './input-group-host.js';
import { WarInputGroupBaseActions } from './input-group-base-actions.js';

/** Suggestions, tags and menu choices of the input group. */
export abstract class WarInputGroupBaseSuggestions extends WarInputGroupBaseActions {
  private lastMenu = '';
  private matches_ = 0;
  private async suggest(query: string): Promise<void> {
    const host = getInputGroupHost(this);
    if (!this.suggestions && !this.provider) return;
    const id = ++host.requestId;
    let found: readonly WarInputGroupSuggestion[] = [];
    try {
      if (this.provider) found = query ? await this.provider(query) : [];
      else {
        const source = this.suggestions!;
        const list =
          typeof source === 'function'
            ? await source(query)
            : source.filter((item) =>
                item.toLowerCase().includes(query.toLowerCase()),
              );
        const recent = this.recent && !query ? host.recentValues : [];
        const sorted = this.locale
          ? [...list].sort(new Intl.Collator(this.locale).compare)
          : list;
        found = [...new Set([...recent, ...sorted])].map((label) => ({
          label,
        }));
      }
    } catch (error) {
      this.errorState = error instanceof Error ? error.message : String(error);
      return;
    }
    if (id !== host.requestId) return;
    this.matches_ = found.length;
    host.options_ = found.slice(0, 8);
    host.active = -1;
    host.open = found.length ? 'suggest' : '';
  }
  private pick(item: WarInputGroupSuggestion): void {
    const host = getInputGroupHost(this);
    for (const [part, value] of Object.entries(
      item.values ?? { [this.parts[0]!.name]: item.label },
    ))
      host.write(part, value);
    host.open = '';
    host.fire('change', host.detail(this.parts[0]!.name, 'user'));
  }
  addTag(text: string): void {
    const host = getInputGroupHost(this);
    const tag = text.trim();
    const full = this.maxTags > 0 && this.tags.length >= this.maxTags;
    if (!tag || full || this.tags.includes(tag)) return;
    this.tags = [...this.tags, tag];
    host.write('tag', '');
    const input = host.control('tag');
    if (input) input.value = '';
    this.announce(host.text('inputGroupTags', { count: this.tags.length }));
    host.fire('change', host.detail('tag', 'user'));
  }
  removeTag(index: number): void {
    const host = getInputGroupHost(this);
    if (!this.tags[index]) return;
    this.tags = this.tags.filter((_, i) => i !== index);
    host.fire('change', host.detail('tag', 'user'));
  }
  private toggle(toggle: WarInputGroupToggle): void {
    const host = getInputGroupHost(this);
    toggle.pressed = !toggle.pressed;
    host.fire('toggle-change', {
      id: toggle.id,
      pressed: toggle.pressed,
    });
    this.requestUpdate();
  }
  private chooseMenu(id: string): void {
    const host = getInputGroupHost(this);
    this.lastMenu = id;
    host.open = '';
    void this.run(id);
    this.requestUpdate();
  }
  // ---- rendering -----------------------------------------------------------

  private combo(action: string): string | undefined {
    return Object.entries(this.shortcuts ?? {}).find(
      ([, name]) => name === action,
    )?.[0];
  }
  private hint(action: string, label: string): string {
    const combo = this.combo(action);
    return combo ? `${label} (${combo})` : label;
  }
}
