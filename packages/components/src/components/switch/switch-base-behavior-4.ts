import { onClick, onBlur, onPromptKey } from './switch-interaction.js';
import { getSwitchHost } from './switch-host.js';
import { render } from './switch-render.js';
import { SwitchBaseBehavior3 } from './switch-base-behavior-3.js';

/** Behavior group 4 of the switch. */
export class SwitchBaseBehavior4 extends SwitchBaseBehavior3 {
  protected readonly onClick = (event: MouseEvent): void => onClick(getSwitchHost(this), event);

  protected readonly onBlur = (): void => onBlur(getSwitchHost(this));

  protected readonly onPromptKey = (event: KeyboardEvent): void => onPromptKey(getSwitchHost(this), event);

  override render() { return render(getSwitchHost(this)); }
}
