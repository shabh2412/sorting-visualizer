import PropTypes from "prop-types";

// previous / play-pause / next buttons and the progress of the steps.
// it keeps no state and no timer, the parent owns them and passes props.
const StepControls = ({
  currentStepIndex,
  totalSteps,
  isPlaying,
  canGoPrevious,
  canGoNext,
  onPrevious,
  onNext,
  onPlay,
  onPause,
}) => {
  const has_steps = totalSteps > 0;
  const is_completed = has_steps && currentStepIndex >= totalSteps - 1;
  const status = !has_steps ? "No steps" : isPlaying ? "Playing" : is_completed ? "Completed" : "Paused";

  return (
    <div className="step-controls w-[80dvw] mx-auto my-4 flex flex-col items-center gap-2">
      <div className="flex justify-center gap-2 flex-wrap w-full">
        <button
          className="btn btn-secondary btn-sm flex-1 sm:flex-none"
          onClick={onPrevious}
          disabled={!canGoPrevious}
        >
          Previous
        </button>
        <button
          className="btn btn-primary btn-sm flex-1 sm:flex-none"
          onClick={isPlaying ? onPause : onPlay}
          disabled={!isPlaying && !canGoNext}
          aria-pressed={isPlaying}
        >
          {isPlaying ? "Pause" : "Play"}
        </button>
        <button
          className="btn btn-secondary btn-sm flex-1 sm:flex-none"
          onClick={onNext}
          disabled={!canGoNext}
        >
          Next
        </button>
      </div>
      {/* status as text, so it does not depend on the button label only */}
      <p className="label-text" role="status" aria-live="polite">
        Step {has_steps ? currentStepIndex + 1 : 0} / {totalSteps} · {status}
      </p>
      <progress
        className="progress progress-primary w-full"
        value={has_steps ? currentStepIndex + 1 : 0}
        max={Math.max(totalSteps, 1)}
        aria-label="Step progress"
      ></progress>
    </div>
  );
};

StepControls.propTypes = {
  currentStepIndex: PropTypes.number.isRequired,
  totalSteps: PropTypes.number.isRequired,
  isPlaying: PropTypes.bool.isRequired,
  canGoPrevious: PropTypes.bool.isRequired,
  canGoNext: PropTypes.bool.isRequired,
  onPrevious: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
  onPlay: PropTypes.func.isRequired,
  onPause: PropTypes.func.isRequired,
};

export default StepControls;
