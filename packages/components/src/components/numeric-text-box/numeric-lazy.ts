/** Loads and registers WarNumericTextBox on demand, so bundlers can split it out. */
export async function loadNumericTextBox(): Promise<CustomElementConstructor> {
  await import('./war-numeric-text-box.js');
  return customElements.get('war-numeric-text-box') as CustomElementConstructor;
}
