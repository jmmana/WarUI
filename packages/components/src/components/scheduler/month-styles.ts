import { css } from 'lit';

export const monthStyles = css`
  .month {
    overflow: auto;
    max-block-size: var(--war-scheduler-height, 36rem);
  }
  .week {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
  }
  .weekday {
    padding-block: 0.375rem;
    text-align: center;
    font-weight: 600;
    overflow: hidden;
  }
  .month-day {
    position: relative;
    display: flex;
    flex-direction: column;
    min-block-size: calc(var(--lanes) * 1.5rem + 3.5rem);
    border-block-start: 1px solid var(--war-color-border);
    border-inline-start: 1px solid var(--war-color-border-subtle);
    cursor: pointer;
  }
  .month-day:first-child {
    border-inline-start: 0;
  }
  .month-day .number {
    padding: 0.125rem 0.375rem;
    block-size: 1.5rem;
  }
  .month-day.outside .number {
    color: var(--war-color-on-surface-subtle);
    opacity: 0.6;
  }
  .month-day.today .number {
    color: var(--war-color-primary);
    font-weight: 700;
  }
  .month-day .bar {
    inset-block-start: calc(var(--lane) * 1.5rem + 1.6rem);
  }
  .month-day .bar.single {
    background: transparent;
    gap: 0.25rem;
  }
  .more {
    margin-block-start: auto;
    padding: 0 0.375rem 0.125rem;
    border: 0;
    background: transparent;
    color: var(--war-color-primary);
    text-align: start;
    font-size: 0.75rem;
    white-space: nowrap;
  }
  @container (max-width: 30rem) {
    .month-day .bar .time {
      display: none;
    }
    .month-day .event {
      padding-inline: 0.125rem;
      font-size: 0.6875rem;
    }
    .month-day .event .title {
      text-overflow: clip;
    }
  }
`;
