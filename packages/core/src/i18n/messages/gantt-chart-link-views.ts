/** Texts of broken links and dependency chains, part of `gantt-chart-parts`. */
export const en = {
  ganttChartViolationStartFinish: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: 'Starts # day before {name} finishes',
      other: 'Starts # days before {name} finishes',
    },
  },
  ganttChartViolationStartStart: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: 'Starts # day before {name} starts',
      other: 'Starts # days before {name} starts',
    },
  },
  ganttChartViolationFinishFinish: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: 'Finishes # day before {name} finishes',
      other: 'Finishes # days before {name} finishes',
    },
  },
  ganttChartViolationFinishStart: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: 'Finishes # day before {name} starts',
      other: 'Finishes # days before {name} starts',
    },
  },
  ganttChartChainUpstream: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# upstream task highlighted',
      other: '# upstream tasks highlighted',
    },
  },
  ganttChartChainDownstream: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# downstream task highlighted',
      other: '# downstream tasks highlighted',
    },
  },
  ganttChartChainBoth: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# linked task highlighted',
      other: '# linked tasks highlighted',
    },
  },
};

export const es: typeof en = {
  ganttChartViolationStartFinish: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: 'Empieza # día antes de que termine {name}',
      other: 'Empieza # días antes de que termine {name}',
    },
  },
  ganttChartViolationStartStart: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: 'Empieza # día antes de que empiece {name}',
      other: 'Empieza # días antes de que empiece {name}',
    },
  },
  ganttChartViolationFinishFinish: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: 'Termina # día antes de que termine {name}',
      other: 'Termina # días antes de que termine {name}',
    },
  },
  ganttChartViolationFinishStart: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: 'Termina # día antes de que empiece {name}',
      other: 'Termina # días antes de que empiece {name}',
    },
  },
  ganttChartChainUpstream: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# tarea anterior resaltada',
      other: '# tareas anteriores resaltadas',
    },
  },
  ganttChartChainDownstream: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# tarea posterior resaltada',
      other: '# tareas posteriores resaltadas',
    },
  },
  ganttChartChainBoth: {
    type: 'plural' as const,
    argument: 'count',
    variants: {
      one: '# tarea enlazada resaltada',
      other: '# tareas enlazadas resaltadas',
    },
  },
};
