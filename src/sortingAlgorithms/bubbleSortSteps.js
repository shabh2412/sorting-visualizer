export function createBubbleSortSteps(inputArray) {
    const array = [...inputArray];

    const steps = [{
        type: "start",
        array: [...array],
        indices: [],
        values: [],
    }];

    for (let i = 0; i < array.length - 1; i++) {
        for (let j = 0; j < array.length - 1; j++) {
            const values = [array[j], array[j + 1]];

            steps.push({
                type: "compare",
                array: [...array],
                indices: [j, j + 1],
                values,
            });

            if (array[j] > array[j + 1]) {
                [array[j], array[j + 1]] = [array[j + 1], array[j]];

                steps.push({
                    type: "swap",
                    array: [...array],
                    indices: [j, j + 1],
                    values,
                });
            }
        }
    }

    steps.push({
        type: "complete",
        array: [...array],
        indices: [],
        values: [],
    });

    return steps;
}