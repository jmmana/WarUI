import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F13',
  title: 'Class instances',
  description:
    'With discovery.includeAccessors the getters and setters of a class are rows; writes go through the setter.',
  expectedBehavior:
    'Health 150 is stored as 100 and shown so. Is alive has no setter, so it is read only and follows health.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'accessors',
      label: 'includeAccessors',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'strategy',
      label: 'updateStrategy',
      type: 'select',
      default: 'copyOnWrite',
      options: [
        { value: 'copyOnWrite', label: 'copyOnWrite' },
        { value: 'mutate', label: 'mutate' },
      ],
    },
  ],
  sources: propertyGridSources(
    'grid.value = new Entity();\ngrid.discovery = { includeAccessors: true };',
  ),
  async render(target, values) {
    class Entity {
      #health = 50;
      get health(): number {
        return this.#health;
      }
      set health(value: number) {
        this.#health = Math.min(100, Math.max(0, value));
      }
      get isAlive(): boolean {
        return this.#health > 0;
      }
      /** Private fields cannot be copied from outside. */
      clone(): Entity {
        const copy = new Entity();
        copy.health = this.#health;
        return copy;
      }
    }
    let show = (_: string) => {};
    const grid = await renderPropertyGrid(target, {
      value: new Entity(),
      updateStrategy: values['strategy'] as 'mutate' | 'copyOnWrite',
      discovery: { includeAccessors: Boolean(values['accessors']) },
    });
    addButton(target, 'Log instance internals', () => {
      const entity = grid.getValue() as Entity;
      show(
        `health ${entity.health}, isAlive ${entity.isAlive}, instanceof Entity: ${entity instanceof Entity}`,
      );
    });
    show = addPanel(target, 'Instance');
  },
};

export default example;
