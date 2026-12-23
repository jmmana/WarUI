/** Types of the headless form store. */
import type { WarForm } from './war-form.js';

/** The settings of war-form that need no element. */
export type WarFormStoreOptions = Partial<
  Pick<
    WarForm,
    | 'initialValues'
    | 'validators'
    | 'validate'
    | 'schema'
    | 'messages'
    | 'validateOn'
    | 'missingPaths'
    | 'fields'
    | 'isEqual'
    | 'arrayDirtyMode'
    | 'history'
    | 'submitHandler'
    | 'onValuesChange'
    | 'onReset'
    | 'onRestore'
  >
>;

/** The same methods as war-form, plus binding and destroying. */
export type WarFormStore = Pick<
  WarForm,
  | 'formState'
  | 'isDirty'
  | 'isPristine'
  | 'isTouched'
  | 'isUntouched'
  | 'dirtyFields'
  | 'touchedFields'
  | 'getInitialValues'
  | 'getValue'
  | 'getValues'
  | 'getState'
  | 'getDirtyValues'
  | 'isFieldDirty'
  | 'isFieldTouched'
  | 'setTouched'
  | 'setValue'
  | 'setValues'
  | 'setInitialValues'
  | 'batch'
  | 'reset'
  | 'resetField'
  | 'snapshot'
  | 'restore'
  | 'subscribe'
  | 'fieldArray'
  | 'getArrayChanges'
  | 'unregister'
  | 'checkValidity'
  | 'setErrors'
  | 'getErrors'
  | 'clearErrors'
  | 'submit'
  | 'canUndo'
  | 'canRedo'
  | 'undo'
  | 'redo'
  | 'exportState'
  | 'importState'
> & {
  /** Keeps a war-form and the store in step; returns how to unbind. */
  bind(form: WarForm): () => void;
  destroy(): void;
};
