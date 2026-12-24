import { Component, ElementRef, ViewChild, type AfterViewInit } from '@angular/core';
import { WarDataView } from '@warlockcode/warui-angular';
import type { WarDataView as DataViewElement } from '@warlockcode/warui';

function getSeededRows(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    name: `Product ${index + 1}`,
    category: ['Tools', 'Paper', 'Cables'][index % 3],
    price: ((index * 37) % 90) + 10,
    stock: (index * 13) % 50,
  }));
}

@Component({
  selector: 'app-example',
  imports: [WarDataView],
  template: '<war-data-view-angular #view />',
})
export class ExampleComponent implements AfterViewInit {
  @ViewChild('view', { read: ElementRef }) view!: ElementRef<HTMLElement>;

  ngAfterViewInit(): void {
    const list = this.view.nativeElement.querySelector('war-data-view') as DataViewElement;
    list.keyField = 'id';
    list.layout = 'table';
    list.rowColumns = [{"field":"id","header":"Id"},{"field":"name","header":"Name"},{"field":"category","header":"Category"},{"field":"price","header":"Price"},{"field":"stock","header":"Stock"}];
    list.showRowHeader = false;
    list.selectionMode = 'multiple';
    list.setDensity('compact');
    list.data = getSeededRows(10);
  }
}
