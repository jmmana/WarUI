import { createPaginationController } from '@warlockcode/warui';
import {
  labButton,
  labOutput,
  paginationLab,
} from '../../lib/pagination-example.js';

export default paginationLab(
  'PAGI-A01-F20',
  'Shared state controller for multiple instances',
  'One headless controller binds a top pager, a bottom pager and a summary so they always agree.',
  'Using either pager updates all views; removing a view does not affect the others.',
  [['total-items', '250']],
  (target, make) => {
    const controller = createPaginationController({ totalItems: 250 });
    const summary = labOutput(target);
    const views = target.ownerDocument.createElement('div');
    const add = () => {
      const pager = make();
      pager.controller = controller;
      views.append(pager);
    };
    const show = () => {
      const state = controller.getState();
      summary.textContent = `controller: page ${state.page}, size ${state.pageSize}, views ${views.children.length}`;
    };
    controller.subscribe(show);
    target.append(views);
    add();
    add();
    labButton(target, 'Add view', () => {
      add();
      show();
    });
    labButton(target, 'Remove view', () => {
      views.lastElementChild?.remove();
      show();
    });
    labButton(target, 'controller.setPage(1)', () => controller.setPage(1));
    show();
  },
);
