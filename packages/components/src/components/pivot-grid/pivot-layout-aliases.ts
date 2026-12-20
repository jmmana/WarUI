import type { windowRange } from './pivot-field-tree.js';
import type { PivotLayoutModel } from './pivot-layout.js';
import type { PivotLayoutController } from './pivot-layout-ui.js';
import type { ControllerHost } from './pivot-layout-controller-host.js';

export type PopupState = NonNullable<PivotLayoutController['popup']>;

export type DialogState = NonNullable<PivotLayoutController['dialog']>;

export type PopupMembers = ReturnType<PivotLayoutController['popupMembers']>;

export type MemberWindow = ReturnType<typeof windowRange>;

export type MenuInfo = ReturnType<PivotLayoutModel['fieldInfo']>;

export type FieldListOptions = ControllerHost['fieldList'];

export type FieldList = NonNullable<ControllerHost['fieldList']>;

export type TreeRow = ReturnType<PivotLayoutController['visibleRows']>[number];

export type GrabState = NonNullable<PivotLayoutController['grab']>;
