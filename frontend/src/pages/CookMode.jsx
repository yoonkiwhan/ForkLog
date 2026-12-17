import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  EyeSlashIcon,
  XMarkIcon,
} from "../components/icons";
import { stepTimerMinutes } from "../cook/cookSession";
import ExitDialog from "../cook/ExitDialog";
import FinishMealDialog, { EMPTY_FINISH_FORM } from "../cook/FinishMealDialog";
import { IngredientsSlide, PrepSlide, StepSlide } from "../cook/slides";
import StepTimer from "../cook/StepTimer";
import { useCookSession } from "../cook/useCookSession";

/**
 * Full-screen cook mode: prep, ingredients, then one slide per step with a
 * timer, and a dialog to save the meal at the end. The pieces live in src/cook/.
 */
export default function CookMode() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const cook = useCookSession(slug);
  const { version, slideIndex, position, currentStep, steps } = cook;
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [timerHidden, setTimerHidden] = useState(false);
  const [finishTimings, setFinishTimings] = useState(null);
  const [finishForm, setFinishForm] = useState(EMPTY_FINISH_FORM);

  useEffect(() => setTimerHidden(false), [slideIndex]);

  if (cook.loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900">
        <div className="animate-pulse text-gray-200">Loading cook mode…</div>
      </div>
    );
  }
  if (cook.error || !cook.recipe) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="rounded-lg bg-red-900/30 border border-red-800 text-red-200 px-4 py-3">
          {cook.error || "Recipe not found"}
        </div>
      </div>
    );
  }
  if (!version) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="rounded-lg bg-amber-900/20 border border-amber-700/50 text-amber-200 px-4 py-3">
          No version to cook. Add a version first.
        </div>
      </div>
    );
  }

  const onNext = () => {
    const timings = cook.next();
    if (timings) setFinishTimings(timings);
  };
  const showStep = position.isStepSlide && currentStep;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gray-900">
      <div className="absolute top-4 right-4 z-10">
        <button
          type="button"
          onClick={() => setShowExitConfirm(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
        >
          <XMarkIcon className="h-4 w-4 shrink-0" /> Stop cooking
        </button>
      </div>

      {showExitConfirm && (
        <ExitDialog
          onKeepCooking={() => setShowExitConfirm(false)}
          onStop={() => navigate(`/recipes/${slug}`)}
        />
      )}

      {finishTimings && (
        <FinishMealDialog
          slug={slug}
          versionId={version.id}
          stepCount={steps.length}
          timings={finishTimings}
          form={finishForm}
          setForm={setFinishForm}
          onCancel={() => setFinishTimings(null)}
          onSaved={() => {
            setFinishTimings(null);
            setFinishForm(EMPTY_FINISH_FORM);
            navigate(`/recipes/${slug}`);
          }}
        />
      )}

      <div
        className={`flex-1 flex flex-col min-h-0 min-w-0 px-6 pt-16 pb-4 overflow-auto ${position.isStepSlide ? "" : "flex items-start justify-start"}`}
      >
        {!position.isStepSlide && (
          <div className="w-full max-w-6xl mx-auto flex flex-col items-start min-h-0 flex-1">
            {slideIndex === 0 && <PrepSlide version={version} />}
            {slideIndex === 1 && <IngredientsSlide version={version} />}
          </div>
        )}
        {showStep && (
          <StepSlide
            step={currentStep}
            stepNumber={position.stepIndex + 1}
            totalSteps={steps.length}
            stepStartTime={cook.stepStartTime}
          />
        )}
      </div>

      {showStep && !timerHidden && (
        <div className="shrink-0 px-6 pb-4">
          <div className="max-w-6xl mx-auto rounded-xl border-2 border-amber-700/50 bg-amber-50/10 p-4">
            <StepTimer key={`timer-${position.stepIndex}`} defaultMinutes={stepTimerMinutes(currentStep)}>
              <button
                type="button"
                onClick={() => setTimerHidden(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-500 px-3 py-1.5 text-sm font-medium text-gray-300 hover:bg-gray-700"
              >
                <EyeSlashIcon className="h-4 w-4 shrink-0" />
                Hide
              </button>
            </StepTimer>
          </div>
        </div>
      )}

      {showStep && timerHidden && (
        <div className="shrink-0 px-6 pb-4">
          <div className="max-w-6xl mx-auto flex justify-end">
            <button
              type="button"
              onClick={() => setTimerHidden(false)}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-lg hover:bg-indigo-500"
            >
              <ClockIcon className="h-4 w-4 shrink-0" />
              Show Timer
            </button>
          </div>
        </div>
      )}

      <div className="shrink-0 flex items-center justify-center gap-4 py-3">
        <button
          type="button"
          onClick={cook.previous}
          disabled={slideIndex === 0}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-500 px-4 py-2 text-sm font-medium text-gray-200 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-700"
        >
          <ChevronLeftIcon className="h-4 w-4 shrink-0" /> Previous
        </button>
        <span className="text-sm text-gray-300">{position.title}</span>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          {position.nextLabel} <ChevronRightIcon className="h-4 w-4 shrink-0" />
        </button>
      </div>
    </div>
  );
}
