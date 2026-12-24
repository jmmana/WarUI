/** The canvas (loaded when it is shown): war-diagram with the steps drawn over it. */
import { en } from '@warlockcode/warui-core/i18n/messages/workflow-designer-editing';
import { registerMessages } from '../../../base/messages.js';
export { renderCanvas as render } from '../canvas-view.js';
export { canvasStyles as styles } from '../canvas-styles.js';

registerMessages('workflowDesigner', 'en', en);
