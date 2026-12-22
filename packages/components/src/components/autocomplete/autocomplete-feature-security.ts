import * as implementation from './autocomplete-security.js';
import { computeCleanPaste } from './autocomplete-clean-paste.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';

registerAutoCompleteFeature('security', { ...implementation, computeCleanPaste });
