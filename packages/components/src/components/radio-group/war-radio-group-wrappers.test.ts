import { expect, test } from 'vitest';
import angular from '../../../../angular/src/generated/WarRadioGroup.ts?raw';
import vue from '../../../../vue/src/generated/WarRadioGroup.ts?raw';
import blazor from '../../../../../dotnet/src/WarUI.Blazor/Generated/WarRadioGroup.razor.cs?raw';

test('RADI-A10-F03 Angular wrapper supports forms and outputs', () => {
  expect(angular).toContain('NG_VALUE_ACCESSOR');
  expect(angular).toContain('readonly change = output');
});

test('RADI-A10-F04 Vue wrapper supports v-model and slots', () => {
  expect(vue).toContain('update:modelValue');
  expect(vue).toContain('slots');
});

test('RADI-A10-F05 Blazor wrapper supports binding and content', () => {
  expect(blazor).toContain('ValueChanged');
  expect(blazor).toContain('RenderFragment? ChildContent');
});
