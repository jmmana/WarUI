/** The form itself (loaded as it connects): values, checks and submit. */
import { en } from '@warlockcode/warui-core/i18n/messages/form';
import { registerMessages } from '../../../base/messages.js';
import { FormController } from '../form-controller.js';
import type { WarForm } from '../war-form.js';

registerMessages('form', 'en', en);

/** Creates the behaviour of one form. */
export function createController(host: WarForm): FormController {
  return new FormController(host);
}
