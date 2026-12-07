import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';
import {
  ICON_BUTTON_ADAPTERS,
  applyIconButtonModel,
  type WarIconButton,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A08-F09',
    title: 'Data adapters',
    description:
      'Adapters convert a legacy shape to the model and back; custom ones take two functions.',
    expectedBehavior: 'The data shape changes and the display stays.',
    controls: [choice('adapter', 'Adapter', 'legacy', ['legacy', 'menu'])],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
      ]) as HTMLElement & WarIconButton;
      const log = readout(doc, '');
      const data =
        v.adapter === 'menu'
          ? ICON_BUTTON_ADAPTERS.menu.fromModel({
              label: 'Pin',
              icon: 'star',
              toggle: true,
            })
          : ICON_BUTTON_ADAPTERS.legacy.fromModel({
              label: 'Pin',
              icon: 'star',
              toggle: true,
            });
      const model =
        v.adapter === 'menu'
          ? ICON_BUTTON_ADAPTERS.menu.toModel(data as never)
          : ICON_BUTTON_ADAPTERS.legacy.toModel(data as never);
      applyIconButtonModel(btn, model);
      log.textContent = `data=${JSON.stringify(data)}`;
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
    ]),
);
