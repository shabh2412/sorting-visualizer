const partition = async ({ arr, low, high, swap, set_selected_item_idx, set_selection_sort_idx, speed, wait }) => {
  const pivot = arr[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    set_selected_item_idx(j);
    await wait(speed);
    if (arr[j] < pivot) {
      set_selection_sort_idx(j);
      i++;
      await swap(i, j, arr);
      set_selected_item_idx(i);
    }
  }
  await swap(i + 1, high, arr);
  return i + 1;
};

const quickSortMain = async ({ arr, low, high, swap, set_selected_item_idx, set_selection_sort_idx, speed, wait }) => {
  if (low < high) {
    const partitionIndex = await partition({ arr, low, high, swap, set_selected_item_idx, set_selection_sort_idx, speed, wait });
    await Promise.all([
      quickSortMain({ arr, low, high: partitionIndex - 1, set_selected_item_idx, set_selection_sort_idx, speed, swap, wait }),
      quickSortMain({ arr, low: partitionIndex + 1, high, set_selected_item_idx, set_selection_sort_idx, speed, swap, wait }),
    ]);
  }
};

export const debouncedQuickSort = async ({ array, start_stopwatch, stop_stopwatch, set_sorting, set_is_sorted, set_selected_item_idx, set_selection_sort_idx, finalised_n, wait, swap, speed, }) => {
  try {
    start_stopwatch();
    set_sorting(true);
    if (finalised_n < 1) return;
    const arr = JSON.parse(JSON.stringify(array));
    await quickSortMain({ arr, low: 0, high: arr.length - 1, set_selected_item_idx, set_selection_sort_idx, speed, swap, wait });
  } catch (error) {
    console.error(error);
  } finally {
    set_sorting(false);
    set_is_sorted(true);
    set_selected_item_idx(-1);
    set_selection_sort_idx(-1);
    stop_stopwatch();
  }
};

export const quickSort = {
  func: debouncedQuickSort,
  description: "Quick Sort is an efficient sorting algorithm that uses a divide-and-conquer approach to sort elements by partitioning the array around a pivot element.",
  name: "Quick Sort",
  id: "quick-sort",
  algorithm: "Quick Sort",
  url: "https://en.wikipedia.org/wiki/Quicksort",
  img: "https://upload.wikimedia.org/wikipedia/commons/6/6a/Sorting_quicksort_anim.gif",
  time_complexity: "O(n log n)",
  space_complexity: "O(log n)",
  difficulty: "medium",
  tags: ["quick", "sorting", "algorithm"],
  steps: [
    "Choose the last value in the active range as the pivot.",
    "Scan the range and compare each value with the pivot.",
    "Move values smaller than the pivot to its left side.",
    "Place the pivot between the smaller and greater-or-equal values.",
    "Recursively sort the left and right ranges."
  ],
  code: `function quickSort(arr, low = 0, high = arr.length - 1) {
  if (low >= high) return;

  const pivot = arr[high];
  let boundary = low - 1;
  for (let scan = low; scan < high; scan++) {
    if (arr[scan] < pivot) {
      boundary++;
      if (boundary !== scan) {
        [arr[boundary], arr[scan]] = [arr[scan], arr[boundary]];
      }
    }
  }

  [arr[boundary + 1], arr[high]] = [arr[high], arr[boundary + 1]];
  const pivotIndex = boundary + 1;
  quickSort(arr, low, pivotIndex - 1);
  quickSort(arr, pivotIndex + 1, high);
}`,
  algorithm_in_english: [
    "Choose the last value in the active range as the pivot.",
    "Scan the active range and compare each value with the pivot.",
    "Move values smaller than the pivot to its left side.",
    "Place the pivot between the smaller and greater-or-equal values.",
    "Repeat the process recursively for the left and right ranges."
  ],
  use_cases: [
    "Quick Sort is efficient for large datasets due to its average-case time complexity of O(n log n).",
    "It is often used in systems where space is at a premium, as it has a low space complexity of O(log n).",
    "Quick Sort is a good choice for arrays that are not too large and not too small.",
    "It is widely used in practical implementations of efficient sorting algorithms, such as in the standard libraries of many programming languages."
  ],
  youtube_tutorial_ids: [
    "7h1s2SojIRw",
    "Dl6HT-NM_q4",
    "Z8svOqamag8",
  ],
};
