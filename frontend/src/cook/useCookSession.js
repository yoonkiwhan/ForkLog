import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import {
  finishTimings,
  secondsSince,
  slidePosition,
  sortSteps,
} from "./cookSession";

/**
 * Loads the recipe for cook mode and keeps track of where the cook is: the
 * current slide, when each step was opened and how long each took.
 *
 * `next()` moves on, or on the last step returns the meal's timings for the
 * finish dialog (and stays on that slide).
 */
export function useCookSession(slug) {
  const [recipe, setRecipe] = useState(null);
  const [version, setVersion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [stepStartTimes, setStepStartTimes] = useState({});
  const [stepDurationsSeconds, setStepDurationsSeconds] = useState([]);

  const steps = version ? sortSteps(version.steps) : [];
  const position = slidePosition(slideIndex, steps.length);
  const { isStepSlide, stepIndex, isLastStep, totalSlides } = position;
  const currentStep = isStepSlide ? steps[stepIndex] : undefined;

  useEffect(() => {
    if (!slug) return;
    api.recipes
      .get(slug)
      .then((r) => {
        setRecipe(r);
        setVersion(r.latest_version ?? null);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [slug]);

  // Note when each step is first opened.
  useEffect(() => {
    if (!isStepSlide || stepIndex < 0 || stepIndex >= steps.length) return;
    if (stepStartTimes[stepIndex]) return;
    setStepStartTimes((prev) => ({ ...prev, [stepIndex]: new Date().toISOString() }));
  }, [isStepSlide, stepIndex, steps.length, stepStartTimes]);

  const previous = useCallback(() => setSlideIndex((i) => Math.max(0, i - 1)), []);

  const next = useCallback(() => {
    if (isLastStep) {
      return finishTimings({
        stepStartTimes,
        stepDurationsSeconds,
        lastStepIndex: stepIndex,
        nowMs: Date.now(),
      });
    }
    if (isStepSlide && stepIndex >= 0 && stepStartTimes[stepIndex]) {
      const seconds = secondsSince(stepStartTimes[stepIndex], Date.now());
      setStepDurationsSeconds((prev) => {
        const durations = [...prev];
        durations[stepIndex] = seconds;
        return durations;
      });
    }
    setSlideIndex((i) => Math.min(i + 1, totalSlides - 1));
    return null;
  }, [isLastStep, isStepSlide, stepIndex, stepStartTimes, stepDurationsSeconds, totalSlides]);

  return {
    recipe,
    version,
    loading,
    error,
    steps,
    slideIndex,
    position,
    currentStep,
    stepStartTime: stepStartTimes[stepIndex],
    next,
    previous,
  };
}
