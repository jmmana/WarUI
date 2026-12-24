/** Lets the parts that ship apart reach the form code of a war-form. */
import type { FormController } from './form-controller.js';
import type { WarForm } from './war-form.js';

interface Reachable {
  handleCall<T>(use: (engine: FormController) => T): Promise<T>;
}

/** Runs `use` on the form code of a war-form, at once when it is here. */
export const handleFormCall = <T>(
  form: WarForm,
  use: (engine: FormController) => T,
): Promise<T> => (form as unknown as Reachable).handleCall(use);
