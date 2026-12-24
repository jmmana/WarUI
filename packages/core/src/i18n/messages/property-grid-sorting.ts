// Texts of the sorting of property-grid, read only by its lazy code.
export const en = {
  propertyGridSortDescending: 'Sort descending',
  propertyGridSorted: 'Sorted by {mode}, {direction}. Groups: {groupCount}',
  propertyGridByOrder: 'order',
  propertyGridByAlphabet: 'name',
  propertyGridByDeclaration: 'declaration',
  propertyGridByRule: 'custom rule',
  propertyGridAscending: 'ascending',
  propertyGridProperties: 'Properties added: {added}. Removed: {removed}.',
  propertyGridDescending: 'descending',
  propertyGridNameColumn: 'Property',
  propertyGridValueColumn: 'Value',
  propertyGridToolbar: 'Property view',
  propertyGridCategorized: 'Categorized',
  propertyGridCategorizedAlphabetical: 'Categorized, alphabetical',
  propertyGridCategorizedCustom: 'Categorized, custom rule',
};

export const es: Partial<Record<keyof typeof en, string>> = {
  propertyGridSortDescending: 'Orden descendente',
  propertyGridSorted: 'Ordenado por {mode}, {direction}. Grupos: {groupCount}',
  propertyGridByOrder: 'orden',
  propertyGridByAlphabet: 'nombre',
  propertyGridByDeclaration: 'declaración',
  propertyGridByRule: 'regla propia',
  propertyGridAscending: 'ascendente',
  propertyGridProperties:
    'Propiedades agregadas: {added}. Quitadas: {removed}.',
  propertyGridDescending: 'descendente',
  propertyGridNameColumn: 'Propiedad',
  propertyGridValueColumn: 'Valor',
  propertyGridToolbar: 'Vista de propiedades',
  propertyGridCategorized: 'Por categorías',
  propertyGridCategorizedAlphabetical: 'Por categorías, alfabético',
  propertyGridCategorizedCustom: 'Por categorías, regla propia',
};
