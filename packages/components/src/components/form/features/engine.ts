/** The form itself (loaded as it connects): values, checks and submit. */
import { FormController } from '../form-controller.js';
import type { WarForm } from '../war-form.js';

/** Creates the behaviour of one form. */
export function createController(host: WarForm): FormController {
  return new FormController(host);
}
