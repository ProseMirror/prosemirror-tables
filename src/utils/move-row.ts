import type { Node } from 'prosemirror-model';
import type { Transaction } from 'prosemirror-state';

import { CellSelection } from '../cellselection';
import { TableMap } from '../tablemap';

import {
  convertArrayOfRowsToTableNode,
  convertTableNodeToArrayOfRows,
} from './convert';
import { moveRowInArrayOfRows } from './move-row-in-array-of-rows';
import { findTable } from './query';
import { getSelectionRangeInRow } from './selection-range';

/**
 * Parameters for moving a row in a table.
 *
 * @internal
 */
export interface MoveRowParams {
  tr: Transaction;
  originIndex: number;
  targetIndex: number;
  select: boolean;
  pos: number;
}

/**
 * Move a row from index `origin` to index `target`.
 *
 * @internal
 */
export function moveRow(moveRowParams: MoveRowParams): boolean {
  const { tr, originIndex, targetIndex, select, pos } = moveRowParams;
  const $pos = tr.doc.resolve(pos);
  const table = findTable($pos);
  if (!table) return false;

  const indexesOriginRow = getSelectionRangeInRow(
    tr.doc,
    table,
    originIndex,
  )?.indexes;
  const indexesTargetRow = getSelectionRangeInRow(
    tr.doc,
    table,
    targetIndex,
  )?.indexes;

  if (!indexesOriginRow || !indexesTargetRow) return false;

  if (indexesOriginRow.includes(targetIndex)) return false;

  const newTable = moveTableRow(
    table.node,
    indexesOriginRow,
    indexesTargetRow,
    0,
  );

  tr.replaceWith(table.pos, table.pos + table.node.nodeSize, newTable);

  if (!select) return true;

  const map = TableMap.get(newTable);
  const start = table.start;
  const index = targetIndex;
  const lastCell = map.positionAt(index, map.width - 1, newTable);
  const $lastCell = tr.doc.resolve(start + lastCell);

  const firstCell = map.positionAt(index, 0, newTable);
  const $firstCell = tr.doc.resolve(start + firstCell);

  tr.setSelection(CellSelection.rowSelection($lastCell, $firstCell));
  return true;
}

function moveTableRow(
  table: Node,
  indexesOrigin: number[],
  indexesTarget: number[],
  direction: -1 | 1 | 0,
) {
  let rows = convertTableNodeToArrayOfRows(table);

  rows = moveRowInArrayOfRows(rows, indexesOrigin, indexesTarget, direction);

  return convertArrayOfRowsToTableNode(table, rows);
}
