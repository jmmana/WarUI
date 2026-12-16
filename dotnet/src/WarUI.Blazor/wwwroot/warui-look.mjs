import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/speed-dial/features/look.js
var t = e`
  :host([action-shape='rounded']) [part~='action'] {
    border-radius: var(--war-radius-md);
  }
  :host([action-shape='square']) [part~='action'] {
    border-radius: 0;
  }
  :host([align='start']) [part~='actions'] {
    align-items: flex-start;
  }
  :host([align='center']) [part~='actions'] {
    align-items: center;
  }
  :host([align='end']) [part~='actions'] {
    align-items: flex-end;
  }
  :host([unstyled]) [part~='base'],
  :host([unstyled]) [part~='action'] {
    all: unset;
    cursor: pointer;
  }
`;
export { t as styles };
