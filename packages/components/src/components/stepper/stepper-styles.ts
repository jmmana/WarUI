import { css } from 'lit';
import { stepperHeaderStyles } from './stepper-header-styles.js';
import { stepperConnectorStyles } from './stepper-connector-styles.js';
import { stepperPanelStyles } from './stepper-panel-styles.js';
import { stepperActionStyles } from './stepper-action-styles.js';

export const stepperStyles = css`${stepperHeaderStyles}${stepperConnectorStyles}${stepperPanelStyles}${stepperActionStyles}`;
