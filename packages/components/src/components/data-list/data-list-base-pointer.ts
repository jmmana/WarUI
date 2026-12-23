import { DataListBasePerformanceTheme } from './data-list-base-performance-theme.js';
import { featureModule } from '../../base/features.js';
import type { Row } from './data-list-types.js';
import type { WarDataList } from './war-data-list.js';

type DragFeature = typeof import('./features/drag.js');

export class DataListBasePointer extends DataListBasePerformanceTheme {
  private handleDragStartEvent(event: DragEvent, row: Row): void {
    featureModule<DragFeature>(this, 'drag')?.handleDragStart(this as unknown as WarDataList, event, row);
  }

  private handleDragOverEvent(event: DragEvent): void {
    featureModule<DragFeature>(this, 'drag')?.handleDragOver(this as unknown as WarDataList, event);
  }

  private handleDrop(event: DragEvent): void {
    featureModule<DragFeature>(this, 'drag')?.handleDrop(this as unknown as WarDataList, event);
  }

  private handleDragEnd(): void {
    featureModule<DragFeature>(this, 'drag')?.handleDragEnd(this as unknown as WarDataList);
  }
}
