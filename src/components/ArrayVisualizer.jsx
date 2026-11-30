import { useEffect, useMemo, useRef, useState } from "react";
import ArrayLength from "./ArrayLength";
import { SortSpeed } from "./SortSpeed";
import SortButton from "./SortButton";
import { sortingAlgorithms } from "../sortingAlgorithms";
import AlgorithmDetails from "./AlgorithmDetails";
import { useStepPlayback } from "../hooks/useStepPlayback";

// TODO(F3-1 통합): A의 PR이 통합 브랜치에 반영되면 아래 임시 생성기를 지우고
// A의 createBubbleSortSteps(또는 stepGenerators 등록 객체)를 import해서 교체한다.
const TEMP_createBubbleSortSteps = (inputArray) => {
  const arr = [...inputArray];
  const steps = [{ type: "start", array: [...arr], indices: [], values: [] }];
  for (let i = 0; i < arr.length - 1; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      steps.push({ type: "compare", array: [...arr], indices: [j, j + 1], values: [arr[j], arr[j + 1]] });
      if (arr[j] > arr[j + 1]) {
        const before = [arr[j], arr[j + 1]];
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        steps.push({ type: "swap", array: [...arr], indices: [j, j + 1], values: before });
      }
    }
  }
  steps.push({ type: "complete", array: [...arr], indices: [], values: [] });
  return steps;
};

// 단계형 재생을 지원하는 알고리즘. 여기에 없는 알고리즘은 기존 자동 정렬 경로로 실행한다.
const stepGenerators = {
  "Bubble Sort": TEMP_createBubbleSortSteps,
};

// 단계 모드가 아닐 때 매 렌더마다 새 빈 배열이 생겨 hook이 불필요하게 초기화되지 않도록 고정한다.
const EMPTY_STEPS = [];

const STEP_HIGHLIGHT_COLORS = {
  compare: "#ff6347",
  swap: "#32cd32",
  write: "#32cd32",
};

const generateRandomArrayOfSizeN = (n) => {
  if (n <= 0) return [];

  const array = new Array(n);
  for (let i = 0; i < n; i++) {
    array[i] = Math.floor(Math.random() * 10000);
  }
  return array;
};

export const ArrayVisualiser = () => {

  const [n, set_n] = useState(10);
  const [finalised_n, set_finalised_n] = useState(n);
  const [min] = useState(5);
  const [max] = useState(100);
  const [array, set_array] = useState(generateRandomArrayOfSizeN(n));
  const [prev_array, set_prev_array] = useState(array);

  const [selected_item_idx, set_selected_item_idx] = useState(-1);
  const [selection_sort_idx, set_selection_sort_idx] = useState(-1);

  const [sorting, set_sorting] = useState(false);
  const [is_sorted, set_is_sorted] = useState(false);

  const [speed, set_speed] = useState(10);

  const [stopwatch, set_stopwatch] = useState(0);

  const stopwatch_interval = useRef(null);

  const start_stopwatch = () => {
    set_stopwatch(0);
    if (stopwatch_interval.current) {
      clearInterval(stopwatch_interval.current);
    }
    stopwatch_interval.current = setInterval(() => {
      set_stopwatch((prev) => prev + 1);
    }, 10);
    return () => clearInterval(stopwatch_interval.current);
  };

  const stop_stopwatch = () => {
    clearInterval(stopwatch_interval.current);
  };

  const reset_array = () => {
    set_finalised_n(n);
    const new_array = generateRandomArrayOfSizeN(n);
    set_array(JSON.parse(JSON.stringify(new_array)));
    set_prev_array(JSON.parse(JSON.stringify(new_array)));
    set_is_sorted(false);
    set_sorting(false);
    set_stopwatch(0);
    if (stopwatch_interval.current) {
      clearInterval(stopwatch_interval.current);
    }
  };

  const reload_array = () => {
    const arr = JSON.parse(JSON.stringify(prev_array));
    set_finalised_n(arr.length);
    set_n(arr.length);
    set_array(prev_array);
    set_is_sorted(false);
    set_sorting(false);
    set_stopwatch(0);
    if (stopwatch_interval.current) {
      clearInterval(stopwatch_interval.current);
    }
  };

  const swap = async (a, b, arr) => {
    await new Promise((resolve) => setTimeout(() => {
      console.log("sorting", a, b);
      [arr[a], arr[b]] = [arr[b], arr[a]];
      set_array(JSON.parse(JSON.stringify(arr)));
      resolve();
    }, speed));
  };

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const [selected_algorithm, set_selected_algorithm] = useState(null);

  // F3-1: 단계형 재생 상태
  // step_algorithm이 있으면 단계 모드, null이면 기존 자동 정렬 모드다.
  const [step_algorithm, set_step_algorithm] = useState(null);

  // array 또는 알고리즘이 바뀔 때만 새 Step 목록을 만든다(useStepPlayback이 이를 감지해 초기화).
  const steps = useMemo(() => {
    const generator = step_algorithm ? stepGenerators[step_algorithm] : null;
    return generator ? generator(array) : EMPTY_STEPS;
  }, [step_algorithm, array]);

  const {
    currentStep,
    currentStepIndex,
    totalSteps,
    isPlaying,
    canGoPrevious,
    canGoNext,
    previous,
    next,
    play,
    pause,
    reset: reset_playback,
  } = useStepPlayback(steps, speed);

  const is_step_mode = currentStep !== null;
  const display_array = is_step_mode ? currentStep.array : array;
  const highlight_color = is_step_mode ? STEP_HIGHLIGHT_COLORS[currentStep.type] : null;

  const get_bar_color = (index) => {
    if (is_step_mode) {
      return highlight_color && currentStep.indices.includes(index) ? highlight_color : "";
    }
    return selected_item_idx === index ? "#ff6347" : selection_sort_idx === index ? "#32cd32" : "";
  };

  const handle_sort_click = (algo) => {
    set_selected_algorithm(sortingAlgorithms[algo]);
    if (stepGenerators[algo]) {
      // 단계 모드: 실행하지 않고 선택만 한다. 같은 알고리즘을 다시 누르면 처음 단계로 돌아간다.
      set_step_algorithm(algo);
      reset_playback();
      return;
    }
    // 기존 자동 정렬 경로(아직 Step 생성기가 없는 알고리즘)
    set_step_algorithm(null);
    sortingAlgorithms[algo].func(({ array, swap, speed, start_stopwatch, stop_stopwatch, set_sorting, set_is_sorted, set_selected_item_idx, set_selection_sort_idx, finalised_n, wait, set_array, }));
  };

  useEffect(() => {
    reset_array();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <>
    <div className="w-full min-h-[90dvh]" id="array-visualiser">
      {/* a slider to change the size of the array - daisyUI */}
      <ArrayLength min={min} max={max} n={n} set_n={set_n} disabled={sorting} reset_array={reset_array} reload_array={reload_array} is_not_same={JSON.stringify(array) !== JSON.stringify(prev_array)} />

      {/* an array visualiser */}
      <div className="array-visualiser w-[80dvw] mx-auto flex items-end min-h-[10dvh] max-h-[10dvh] h-[10dvh]">
        {/* TODO(F3-1 통합): C의 ArrayBars가 반영되면 <ArrayBars array={display_array} activeIndices={...} />로 교체 */}
        {display_array.map((value, index) => (
          <div
            key={index}
            className="array-visualiser-element bg-primary text-primary-content rounded m-0.5 inline-block"
            style={{
              height: `${(value / 10000) * 100}%`,
              // proportional width, such that when n = 100, then also all the bars are visible in same row.
              width: `${100 / finalised_n}%`,
              backgroundColor: get_bar_color(index),
            }}
          >
          </div>
        ))}
      </div>

      {/* TODO(F3-1 통합): C의 StepControls가 반영되면 아래 임시 컨트롤을 교체 */}
      {is_step_mode && (
        <div className="w-[80dvw] mx-auto mt-4 flex flex-wrap items-center justify-center gap-2">
          <button className="btn btn-sm" onClick={previous} disabled={!canGoPrevious}>Previous</button>
          <button className="btn btn-sm btn-primary" onClick={isPlaying ? pause : play} disabled={!isPlaying && !canGoNext}>
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button className="btn btn-sm" onClick={next} disabled={!canGoNext}>Next</button>
          <span className="label-text" aria-live="polite">
            Step {currentStepIndex + 1} / {totalSteps} ({currentStep.type})
          </span>
        </div>
      )}

      {/* terminal-like UI to display the array */}
      <div className="w-[80dvw] mx-auto p-4 mt-4 text-sm bg-black text-green-500 font-mono rounded-lg flex flex-wrap">
        [
        {display_array.map((value, index) => (
          <p key={index} className="overflow-x-hidden break-words">{value},</p>
        ))}
        ]
      </div>

      {/* setting the sorting speed */}
      <SortSpeed speed={speed} set_speed={set_speed} disabled={sorting} stopwatch={stopwatch} />

      {/* sorting options */}
      <div className="w-[80dvw] mx-auto grid grid-cols-2 md:flex justify-center mt-4 gap-4 flex-wrap">
        {
          Object.keys(sortingAlgorithms)?.map((algo) => <SortButton key={algo} array={array} is_sorted={is_sorted} sorting={sorting} sorting_function={() => handle_sort_click(algo)} title={algo} />)
        }
      </div>

      {/* if any algorithm is selected, then show it's details */}
      <AlgorithmDetails algorithm={selected_algorithm} />
    </div>
  </>;
};