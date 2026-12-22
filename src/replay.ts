import type { Cohort, Operation, Page } from "./sample.js";

export type ReplayRow = Readonly<{ operation: Operation; repeated: boolean; first: boolean; initialRow: number | null }>;
export type ReplayBranch = Readonly<{ cursor: string; page: Page; rows: readonly ReplayRow[]; firstId: string }>;
export type ReplayModel = Readonly<{ initial: Page; stopAfter: 3; older: ReplayBranch; lastCompleted: ReplayBranch }>;

export function deriveReplay(cohort: Cohort): ReplayModel {
  const { initial, older_checkpoint, last_completed_checkpoint } = cohort;
  const stopAfter = 3;
  const handled = new Set(initial.records.slice(0, stopAfter).map((r) => r.id));
  const branch = (cursor: string, page: Page): ReplayBranch => ({
    cursor,
    page,
    firstId: page.records[0].id,
    rows: page.records.map((operation, index) => {
      const initialIndex = initial.records.findIndex(({ id }) => id === operation.id);
      return {
        operation, repeated: handled.has(operation.id), first: index === 0,
        initialRow: initialIndex < 0 ? null : initialIndex + 1
      };
    })
  });
  return {
    initial, stopAfter,
    older: branch(initial.records[1].paging_token, older_checkpoint),
    lastCompleted: branch(initial.records[2].paging_token, last_completed_checkpoint)
  };
}
