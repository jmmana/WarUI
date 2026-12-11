import {
  labButton,
  labInput,
  labOutput,
  paginationLab,
} from '../../lib/pagination-example.js';

export default paginationLab(
  'PAGI-A01-F04',
  'Uncontrolled initial state with defaultPage and defaultPageSize',
  'defaultPage and defaultPageSize seed the state once at mount; later changes are ignored.',
  'Editing defaultPage after mount does not move the pager; Remount applies the new default.',
  [
    ['total-items', '200'],
    ['default-page', '3'],
    ['default-page-size', '25'],
  ],
  (target, make) => {
    const out = labOutput(target);
    const host = target.ownerDocument.createElement('div');
    let pager = make();
    let wanted = '3';
    const show = () => {
      out.textContent = `page ${pager.page}, size ${pager.pageSize}, defaultPage=${pager.defaultPage}`;
    };
    const mount = () => {
      pager = make([['default-page', wanted]]);
      pager.addEventListener('war-page-change', show);
      host.replaceChildren(pager);
      show();
    };
    target.append(host);
    labInput(target, 'defaultPage', wanted, (value) => {
      wanted = value;
      pager.defaultPage = Number(value);
      show();
    });
    labButton(target, 'Remount', mount);
    mount();
  },
);
