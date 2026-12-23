import { DataListBaseAnnouncementsHelp } from './data-list-base-announcements-help.js';
import { columns } from './data-list-columns-transitions.js';
import { getDataListHost } from './data-list-host.js';

export class DataListBaseColumnsTransitions extends DataListBaseAnnouncementsHelp {
  private columns(): number { return columns(getDataListHost(this)); }
}
