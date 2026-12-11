import type { StepDefinition } from '../data/types';

interface StepTimelineProps {
  steps: StepDefinition[];
  stepIndex: number;
  hasNextLesson: boolean;
  onSelectStep: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  variant: 'desktop' | 'mobile';
}

export function StepTimeline({
  steps,
  stepIndex,
  hasNextLesson,
  onSelectStep,
  onPrev,
  onNext,
  variant,
}: StepTimelineProps) {
  const isFirst = stepIndex <= 0;
  const isLast = stepIndex >= steps.length - 1 && !hasNextLesson;

  if (variant === 'desktop') {
    return (
      <div className="steps-bar desktop-only" role="navigation" aria-label="Lesson step timeline">
        <button
          type="button"
          className="step-arrow-btn"
          onClick={onPrev}
          disabled={isFirst}
          aria-label="Previous step"
          title="Previous step (←)"
        >
          ‹
        </button>

        <div className="step-dots">
          {steps.map((step, idx) => {
            const isActive = idx === stepIndex;
            const isDone = idx < stepIndex;
            return (
              <div key={step.id} className="step-dot-wrap">
                {idx > 0 && <span className={`step-connector ${isDone ? 'is-done' : ''}`} />}
                <button
                  type="button"
                  className={`step-dot ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                  onClick={() => onSelectStep(idx)}
                  aria-label={`Step ${idx + 1}: ${step.title}`}
                  aria-current={isActive ? 'step' : undefined}
                  title={`Step ${idx + 1}: ${step.title}`}
                >
                  {idx + 1}
                </button>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="step-arrow-btn"
          onClick={onNext}
          disabled={isLast}
          aria-label="Next step"
          title="Next step (→)"
        >
          ›
        </button>
      </div>
    );
  }

  return (
    <div className="mobile-sticky-stepper mobile-only" role="navigation" aria-label="Mobile step controls">
      <button
        type="button"
        className="mobile-step-nav-btn"
        onClick={onPrev}
        disabled={isFirst}
        aria-label="Previous step"
      >
        ← Back
      </button>

      <div className="mobile-step-pills" aria-label={`Step ${stepIndex + 1} of ${steps.length}`}>
        {steps.map((step, idx) => (
          <button
            key={step.id}
            type="button"
            className={`mobile-step-pip ${idx === stepIndex ? 'is-active' : ''} ${
              idx < stepIndex ? 'is-done' : ''
            }`}
            onClick={() => onSelectStep(idx)}
            aria-label={`Go to step ${idx + 1}: ${step.title}`}
          />
        ))}
        <span className="mobile-step-count">
          {stepIndex + 1}/{steps.length}
        </span>
      </div>

      <button
        type="button"
        className="mobile-step-nav-btn is-primary"
        onClick={onNext}
        disabled={isLast}
        aria-label="Next step"
      >
        Next →
      </button>
    </div>
  );
}
