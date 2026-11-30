import { useCallback, useEffect, useState } from "react";

/**
 * Step 목록을 받아 단계별 재생(이전/다음/재생/일시정지/초기화)을 관리하는 hook.
 *
 * @param {Array<{type: string, array: number[], indices: number[], values: number[], metadata?: object}>} steps
 *   알고리즘 Step 생성기가 반환한 목록. 렌더마다 새 배열이 되지 않도록 호출하는 쪽에서 useMemo로 고정해야 한다.
 * @param {number} speed 재생 간격(ms). 값이 작을수록 빠르다.
 */
export function useStepPlayback(steps, speed) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const totalSteps = steps ? steps.length : 0;
  const lastIndex = Math.max(totalSteps - 1, 0);

  // steps가 새로 만들어지거나 비워지면 진행 상태를 초기화한다.
  // effect 대신 렌더 중에 처리해서 이전 인덱스로 새 steps를 그리는 프레임이 생기지 않게 한다.
  const [trackedSteps, setTrackedSteps] = useState(steps);
  if (steps !== trackedSteps) {
    setTrackedSteps(steps);
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }

  const canGoPrevious = currentStepIndex > 0;
  const canGoNext = currentStepIndex < lastIndex;

  // 재생 timer: 재생 중일 때 setTimeout 하나만 걸고, 인덱스가 바뀔 때마다 다시 건다.
  // cleanup이 이전 timer를 항상 정리하므로 timer가 겹치지 않는다.
  useEffect(() => {
    if (!isPlaying || currentStepIndex >= lastIndex) return undefined;

    const timer = setTimeout(() => {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      // 마지막 Step에 도달하면 자동으로 일시정지한다(처음으로 순환하지 않음).
      if (nextIndex >= lastIndex) setIsPlaying(false);
    }, Math.max(speed, 0));

    return () => clearTimeout(timer);
  }, [isPlaying, currentStepIndex, lastIndex, speed]);

  const previous = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((index) => Math.max(index - 1, 0));
  }, []);

  const next = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((index) => Math.min(index + 1, lastIndex));
  }, [lastIndex]);

  const play = useCallback(() => {
    if (currentStepIndex < lastIndex) setIsPlaying(true);
  }, [currentStepIndex, lastIndex]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  }, []);

  return {
    // 새 배열/알고리즘의 Step 목록으로 바뀌는 렌더에서는 이전 인덱스가
    // 새 목록의 길이를 넘어갈 수 있으므로, 유효하지 않은 인덱스는 null로 취급한다.
    currentStep: steps?.[currentStepIndex] ?? null,
    currentStepIndex,
    totalSteps,
    isPlaying,
    canGoPrevious,
    canGoNext,
    previous,
    next,
    play,
    pause,
    reset,
  };
}
