/**
 * Pure helpers for cook mode: reading a recipe version's steps, notes and
 * ingredients, working out the slide labels, and building the meal record saved
 * at the end. No React and no requests, so `npm test` can check them with Node.
 *
 * Slides run: 0 = "Before you start", 1 = "Ingredients", then one slide per step.
 */

export const FIRST_STEP_SLIDE = 2;
export const DEFAULT_STEP_MINUTES = 10;

/** Steps in their `order`, without changing the version's own list. */
export function sortSteps(steps) {
  if (!steps?.length) return [];
  return [...steps].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

/** A step's instruction, whether the step is a string or an object. */
export function stepText(step) {
  if (step == null) return "";
  return typeof step === "string"
    ? step
    : (step.instruction ?? step.instructions ?? step.text ?? "");
}

export function stepTitle(step) {
  if (step == null || typeof step !== "object") return null;
  return step.title ?? null;
}

export function stepPictures(step) {
  if (step == null || typeof step !== "object") return [];
  const urls = step.media ?? step.pictures ?? [];
  return Array.isArray(urls) ? urls : [];
}

/** Minutes the step's timer starts at: its own duration, else 10. */
export function stepTimerMinutes(step) {
  if (step == null || typeof step !== "object") return DEFAULT_STEP_MINUTES;
  return step.duration_minutes ?? DEFAULT_STEP_MINUTES;
}

/** Notes as `{ type, content }`. Plain strings become tips. */
export function normalizeNotes(notes) {
  const list = notes ?? [];
  if (list.every((n) => typeof n === "object" && n !== null && "content" in n)) {
    return list;
  }
  return list.map((n) => (typeof n === "string" ? { type: "tip", content: n } : n));
}

/** Prep, cook and total minutes that the recipe gives, in that order. */
export function cookTimes(version) {
  const meta = version?.metadata || {};
  return [
    ["Prep", meta.prep_time_minutes],
    ["Cook", meta.cook_time_minutes],
    ["Total", meta.total_time_minutes],
  ]
    .filter(([, value]) => value != null)
    .map(([label, value]) => ({ label, value }));
}

/**
 * One ingredient as `{ measurement, text }`: the bold amount ("2 cups") and the
 * rest ("flour, sifted (packed) (optional)"). A string ingredient is all text.
 */
export function ingredientLine(ing) {
  if (typeof ing === "string") return { measurement: "", text: ing };
  const qty = ing.quantity ?? ing.amount;
  const hasQty = qty !== undefined && qty !== null && qty !== "";
  const measurement = hasQty || ing.unit ? [qty, ing.unit].filter(Boolean).join(" ") : "";
  let text = ing.name ?? "";
  if (ing.preparation) text += `, ${ing.preparation}`;
  const note = ing.notes || ing.note;
  if (note) text += ` (${note})`;
  if (ing.optional) text += " (optional)";
  return { measurement, text };
}

/** Where the cook is: which slide kind, which step, and the labels around it. */
export function slidePosition(slideIndex, stepCount) {
  const isStepSlide = slideIndex >= FIRST_STEP_SLIDE;
  const stepIndex = slideIndex - FIRST_STEP_SLIDE;
  const isLastStep = isStepSlide && stepIndex === stepCount - 1;

  let title = "";
  if (slideIndex === 0) title = "Before you start";
  else if (slideIndex === 1) title = "Ingredients";
  else if (isStepSlide && stepCount) title = `Step ${stepIndex + 1} of ${stepCount}`;

  let nextLabel = "Next";
  if (slideIndex === 0) nextLabel = "Check Ingredients";
  else if (slideIndex === 1) nextLabel = "Start Cooking";
  else if (isLastStep) nextLabel = "Finish cooking";

  return {
    totalSlides: FIRST_STEP_SLIDE + stepCount,
    isStepSlide,
    stepIndex,
    isLastStep,
    title,
    nextLabel,
  };
}

/** Whole seconds between an ISO start time and `nowMs`. */
export function secondsSince(startIso, nowMs) {
  if (!startIso) return 0;
  return Math.round((nowMs - new Date(startIso).getTime()) / 1000);
}

/**
 * The timings saved with a meal when the last step is finished. The last step's
 * time runs to `nowMs`; steps never opened stay empty, as before.
 */
export function finishTimings({ stepStartTimes, stepDurationsSeconds, lastStepIndex, nowMs }) {
  const startedAt = stepStartTimes[0] ?? new Date(nowMs).toISOString();
  const durations = [...stepDurationsSeconds];
  if (durations.length <= lastStepIndex) durations.length = lastStepIndex + 1;
  durations[lastStepIndex] = secondsSince(stepStartTimes[lastStepIndex], nowMs);
  return {
    started_at: new Date(startedAt).toISOString(),
    ended_at: new Date(nowMs).toISOString(),
    step_durations_seconds: durations,
  };
}

/** "4m 5s" label for a step in the finish dialog. */
export function formatStepDuration(seconds) {
  const s = Number(seconds) || 0;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

/** The body sent to `api.meals.create` from the finish dialog. */
export function mealPayload({ versionId, timings, stepCount, form }) {
  return {
    recipe_version: versionId,
    started_at: timings.started_at,
    ended_at: timings.ended_at,
    current_step_index: stepCount,
    step_durations_seconds: timings.step_durations_seconds,
    session_notes: form.session_notes,
    rating: form.rating === "" ? null : parseFloat(form.rating),
    modifications: form.modifications,
    photos: [],
  };
}
