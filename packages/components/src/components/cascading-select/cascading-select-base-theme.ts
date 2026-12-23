import { keymapHelp } from './cascading-select-interaction.js';
import { getCascadingSelectHost } from './cascading-select-host.js';
import { generateTheme, setTheme, getToken, setToken, exportTheme, importTheme, setMessages, setLocale } from './cascading-select-theme.js';
import { type CascadingMessageOverrides } from './cascading-messages.js';
import { type CascadingNode } from './cascading-model.js';
import { removeTag } from './cascading-select-form.js';
import { type TemplateResult } from 'lit';
import { render } from './cascading-select-render.js';
import { CascadingSelectActionsBase } from './cascading-select-base-actions.js';

/** Holds the theme, message, locale and render methods of the cascading select. */
export class CascadingSelectThemeBase extends CascadingSelectActionsBase {
  keymapHelp(): { action: string; key: string }[] { return keymapHelp(getCascadingSelectHost(this)); }

  /** Builds a token set from one seed colour using runtime colour mixing. */
  generateTheme(seed: string): Record<string, string> { return generateTheme(getCascadingSelectHost(this), seed); }

  setTheme(theme: string): void { setTheme(getCascadingSelectHost(this), theme); }

  getToken(name: string): string { return getToken(getCascadingSelectHost(this), name); }

  setToken(name: string, value: string): void { setToken(getCascadingSelectHost(this), name, value); }

  exportTheme(): string { return exportTheme(getCascadingSelectHost(this)); }

  importTheme(json: string): void { importTheme(getCascadingSelectHost(this), json); }

  setMessages(messages: CascadingMessageOverrides): void { setMessages(getCascadingSelectHost(this), messages); }

  setLocale(locale: string): void { setLocale(getCascadingSelectHost(this), locale); }

  removeTag(node: CascadingNode): void { removeTag(getCascadingSelectHost(this), node); }

  protected override render(): TemplateResult { return render(getCascadingSelectHost(this)); }
}
