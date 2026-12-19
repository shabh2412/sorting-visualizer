const LINES = {
  start: [0],
  baseCase: [1],
  pivot: [3],
  compare: [6],
  swap: [9],
  advanceBoundary: [7],
  placePivot: [14, 15],
  recurse: [16, 17],
  complete: [1],
};

/**
 * Quick Sort의 피벗 선택, 비교, 실제 교환, 피벗 확정 과정을 재생용 단계로 만든다.
 * 배열 원소는 숫자이므로 가격 데이터도 같은 생성기를 사용할 수 있다.
 */
export function createQuickSortSteps(inputArray) {
  const array = [...inputArray];
  const steps = [];
  const fixedIndices = new Set();
  let comparisonNumber = 0;
  let partitionNumber = 0;

  const snapshot = () => [...array];
  const fixed = () => [...fixedIndices].sort((a, b) => a - b);
  const addStep = (step) => steps.push({
    array: snapshot(),
    fixedIndices: fixed(),
    ...step,
  });

  addStep({
    type: "start",
    currentIndices: [],
    comparisonIndices: [],
    indices: [],
    values: [],
    didSwap: false,
    partition: 0,
    comparisonNumber: 0,
    isComplete: array.length === 0,
    lines: LINES.start,
    message: array.length === 0
      ? "정렬할 값이 없습니다. 정렬 완료!"
      : "Quick Sort: 피벗을 기준으로 작은 값은 왼쪽, 큰 값은 오른쪽 구간으로 나눕니다.",
  });

  function sortRange(low, high) {
    if (low > high) return;

    if (low === high) {
      fixedIndices.add(low);
      addStep({
        type: "range-complete",
        currentIndices: [],
        comparisonIndices: [],
        indices: [low],
        values: [array[low]],
        didSwap: false,
        partition: partitionNumber,
        comparisonNumber,
        isComplete: false,
        lines: LINES.baseCase,
        message: `${array[low]}은 원소 하나인 구간이므로 이 위치로 확정됩니다.`,
      });
      return;
    }

    partitionNumber += 1;
    const pivotIndex = high;
    const pivot = array[pivotIndex];
    let boundary = low - 1;

    addStep({
      type: "pivot",
      currentIndices: [pivotIndex],
      comparisonIndices: [],
      indices: [pivotIndex],
      values: [pivot],
      pivot,
      range: [low, high],
      didSwap: false,
      partition: partitionNumber,
      comparisonNumber,
      isComplete: false,
      lines: LINES.pivot,
      message: `구간 ${low + 1}~${high + 1}의 마지막 값 ${pivot}을 피벗으로 선택합니다.`,
    });

    for (let scan = low; scan < high; scan += 1) {
      const value = array[scan];
      const shouldMoveLeft = value < pivot;
      comparisonNumber += 1;

      addStep({
        type: "comparison",
        currentIndices: [pivotIndex],
        comparisonIndices: [scan],
        indices: [scan, pivotIndex],
        values: [value, pivot],
        currentValue: pivot,
        comparisonValue: value,
        pivot,
        range: [low, high],
        didSwap: false,
        partition: partitionNumber,
        comparisonNumber,
        isComplete: false,
        lines: shouldMoveLeft
          ? [...LINES.compare, ...LINES.advanceBoundary]
          : LINES.compare,
        message: shouldMoveLeft
          ? `${value} < 피벗 ${pivot}: 왼쪽 구간으로 옮깁니다.`
          : `${value} ≥ 피벗 ${pivot}: 현재 위치에 남깁니다.`,
      });

      if (shouldMoveLeft) {
        boundary += 1;
        if (boundary !== scan) {
          const arrayBefore = snapshot();
          const destinationValue = array[boundary];
          [array[boundary], array[scan]] = [array[scan], array[boundary]];
          addStep({
            type: "swap",
            arrayBefore,
            arrayAfter: snapshot(),
            currentIndices: [boundary],
            comparisonIndices: [scan],
            indices: [boundary, scan],
            values: [destinationValue, value],
            pivot,
            range: [low, high],
            didSwap: true,
            partition: partitionNumber,
            comparisonNumber,
            isComplete: false,
            lines: LINES.swap,
            message: `${value}를 왼쪽 구간으로 옮깁니다.`,
          });
        }
      }
    }

    const finalPivotIndex = boundary + 1;
    const pivotArrayBefore = snapshot();
    const displacedValue = array[finalPivotIndex];
    if (finalPivotIndex !== high) {
      [array[finalPivotIndex], array[high]] = [array[high], array[finalPivotIndex]];
    }
    fixedIndices.add(finalPivotIndex);

    addStep({
      type: "pivot-place",
      arrayBefore: pivotArrayBefore,
      arrayAfter: snapshot(),
      currentIndices: [finalPivotIndex],
      comparisonIndices: finalPivotIndex === high ? [] : [high],
      indices: finalPivotIndex === high ? [high] : [finalPivotIndex, high],
      values: finalPivotIndex === high ? [pivot] : [displacedValue, pivot],
      pivot,
      pivotIndex: finalPivotIndex,
      range: [low, high],
      didSwap: finalPivotIndex !== high,
      partition: partitionNumber,
      comparisonNumber,
      isComplete: false,
      lines: LINES.placePivot,
      message: finalPivotIndex === high
        ? `피벗 ${pivot}은 이미 제자리에 있어 위치가 확정됩니다.`
        : `피벗 ${pivot}을 ${finalPivotIndex + 1}번째 위치에 놓고 확정합니다.`,
    });

    sortRange(low, finalPivotIndex - 1);
    sortRange(finalPivotIndex + 1, high);
  }

  if (array.length > 0) sortRange(0, array.length - 1);

  addStep({
    type: "complete",
    currentIndices: [],
    comparisonIndices: [],
    indices: [],
    values: [],
    didSwap: false,
    partition: partitionNumber,
    comparisonNumber,
    isComplete: true,
    fixedIndices: array.map((_, index) => index),
    lines: LINES.complete,
    message: "모든 구간의 피벗 위치가 정해졌습니다. Quick Sort 정렬 완료!",
  });

  return steps;
}
