export interface WarGridFormulaBarState {
  readonly address: string;
  readonly original: string;
  readonly draft: string;
  readonly editing: boolean;
}

/** Headless formula bar with name box: address, raw content, escape to restore, name box navigation. */
export function createFormulaBar(
  read: (address: string) => string,
  write: (address: string, text: string) => void,
) {
  let state: WarGridFormulaBarState = {
    address: 'A1',
    original: read('A1'),
    draft: read('A1'),
    editing: false,
  };
  return {
    get state() {
      return state;
    },
    select(address: string) {
      state = {
        address,
        original: read(address),
        draft: read(address),
        editing: false,
      };
    },
    type(text: string) {
      state = { ...state, draft: text, editing: true };
    },
    commit() {
      write(state.address, state.draft);
      state = { ...state, original: state.draft, editing: false };
    },
    escape() {
      state = { ...state, draft: state.original, editing: false };
    },
    goTo(nameBoxText: string): boolean {
      if (!/^[A-Z]{1,3}[1-9]\d*$/.test(nameBoxText.trim().toUpperCase()))
        return false;
      this.select(nameBoxText.trim().toUpperCase());
      return true;
    },
  };
}
