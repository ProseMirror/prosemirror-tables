/**
 * Move a row in an array of rows.
 *
 * @internal
 */
export function moveRowInArrayOfRows<T>(
  rows: T[],
  indexesOrigin: number[],
  indexesTarget: number[],
  directionOverride: -1 | 1 | 0,
): T[] {
  const forward = indexesOrigin[0] < indexesTarget[0];
  const after = directionOverride === 0 ? forward : directionOverride === 1;
  const boundary = after
    ? indexesTarget[indexesTarget.length - 1] + 1
    : indexesTarget[0];
  const rowsExtracted = rows.splice(indexesOrigin[0], indexesOrigin.length);

  // Removing the group shifts every later boundary by the full group size.
  const target = forward ? boundary - rowsExtracted.length : boundary;
  rows.splice(target, 0, ...rowsExtracted);
  return rows;
}
