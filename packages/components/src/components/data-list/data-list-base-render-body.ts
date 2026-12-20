import { DataListBaseRender } from './data-list-base-render.js';
import { getDataListHost } from './data-list-host.js';
import { renderBody,skeletons } from './data-list-render-body.js';
import type { Row } from './data-list-types.js';
import type { WarDataListLayoutName } from './types.js';

export class DataListBaseRenderBody extends DataListBaseRender {
  private renderBody(row: Row, previous: Row | undefined, layout: WarDataListLayoutName,) { return renderBody(getDataListHost(this), row, previous, layout); }

  private skeletons(layout: WarDataListLayoutName) { return skeletons(getDataListHost(this), layout); }
}
