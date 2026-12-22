import type * as Suggest from './features/suggest.js';
import { loadFeature } from '../../base/features.js';
import type { WarInputGroupToggle } from './input-group-model.js';
import { getInputGroupHost } from './input-group-host.js';
import { WarInputGroupBaseActions } from './input-group-base-actions.js';

/** Suggestions, tags and menu choices of the input group. */
export abstract class WarInputGroupBaseSuggestions extends WarInputGroupBaseActions {
  private lastMenu = '';
  private matches_ = 0;
  private updateSuggestions(query: string): Promise<void> {
    const feature = this.feature<typeof Suggest>('suggest');
    return feature
      ? feature.updateSuggestions(getInputGroupHost(this), query)
      : loadFeature<typeof Suggest>(this, 'suggest').then((loaded) =>
          loaded?.updateSuggestions(getInputGroupHost(this), query),
        );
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
