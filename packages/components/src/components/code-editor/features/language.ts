/** Syntax colours: the tokenizers of the code view. */
import {
  loadLanguage,
  resolveLanguage,
} from '@warlockcode/warui-core/code-view';
import type { WarFeatureController } from '../../../base/features.js';
import type { CodeEditorHost } from '../code-editor-bridge.js';
import { createTokenizer } from '../code-editor-tokenizer.js';

/** Keeps the tokenizer of the editor in step with `language` and `dialect`. */
export function createController(host: CodeEditorHost): WarFeatureController {
  let wanted = '';
  const sync = async (): Promise<void> => {
    const { language, dialect } = host;
    const key = `${language}\n${dialect}`;
    if (key === wanted) return;
    wanted = key;
    await loadLanguage(language);
    if (wanted !== key) return;
    host.bridge.tokenize = createTokenizer(resolveLanguage(language, dialect));
    host.bridge.paint();
  };
  return {
    willUpdate: () => void sync(),
    hostConnected: () => host.requestUpdate(),
  };
}
