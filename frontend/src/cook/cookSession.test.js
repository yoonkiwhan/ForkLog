import test from "node:test";
import assert from "node:assert/strict";
import {
  cookTimes,
  finishTimings,
  formatStepDuration,
  ingredientLine,
  mealPayload,
  normalizeNotes,
  slidePosition,
  sortSteps,
  stepPictures,
  stepText,
  stepTimerMinutes,
  stepTitle,
} from "./cookSession.js";

test("steps are put in order without changing the recipe's list", () => {
  const steps = [{ order: 2, text: "b" }, { order: 1, text: "a" }, { text: "none" }];
  assert.deepEqual(sortSteps(steps).map((s) => s.text), ["none", "a", "b"]);
  assert.equal(steps[0].text, "b");
  assert.deepEqual(sortSteps(null), []);
});

test("a step's text, title, pictures and timer work for strings and objects", () => {
  assert.equal(stepText("Boil water"), "Boil water");
  assert.equal(stepText({ instruction: "Stir" }), "Stir");
  assert.equal(stepText({ instructions: "Fold" }), "Fold");
  assert.equal(stepText(null), "");
  assert.equal(stepTitle("x"), null);
  assert.equal(stepTitle({ title: "Sauce" }), "Sauce");
  assert.deepEqual(stepPictures({ media: ["a.jpg"] }), ["a.jpg"]);
  assert.deepEqual(stepPictures({ pictures: "oops" }), []);
  assert.equal(stepTimerMinutes({ duration_minutes: 25 }), 25);
  assert.equal(stepTimerMinutes({}), 10);
  assert.equal(stepTimerMinutes("Boil water"), 10);
});

test("plain-string notes become tips", () => {
  assert.deepEqual(normalizeNotes(["Use cold butter"]), [{ type: "tip", content: "Use cold butter" }]);
  const already = [{ type: "warning", content: "Hot" }];
  assert.equal(normalizeNotes(already), already);
  assert.deepEqual(normalizeNotes(undefined), []);
});

test("cook times list only the ones the recipe gives", () => {
  assert.deepEqual(cookTimes({ metadata: { prep_time_minutes: 10, total_time_minutes: 40 } }), [
    { label: "Prep", value: 10 },
    { label: "Total", value: 40 },
  ]);
  assert.deepEqual(cookTimes({}), []);
});

test("an ingredient splits into a bold amount and the rest", () => {
  assert.deepEqual(ingredientLine("salt to taste"), { measurement: "", text: "salt to taste" });
  assert.deepEqual(
    ingredientLine({ quantity: 2, unit: "cups", name: "flour", preparation: "sifted", note: "packed", optional: true }),
    { measurement: "2 cups", text: "flour, sifted (packed) (optional)" }
  );
  assert.deepEqual(ingredientLine({ amount: "1", name: "egg" }), { measurement: "1", text: "egg" });
  assert.deepEqual(ingredientLine({ quantity: "", name: "pepper" }), { measurement: "", text: "pepper" });
});

test("slide labels follow prep, ingredients, then each step", () => {
  assert.deepEqual(
    [0, 1, 2, 4].map((i) => {
      const p = slidePosition(i, 3);
      return [p.title, p.nextLabel, p.isLastStep];
    }),
    [
      ["Before you start", "Check Ingredients", false],
      ["Ingredients", "Start Cooking", false],
      ["Step 1 of 3", "Next", false],
      ["Step 3 of 3", "Finish cooking", true],
    ]
  );
  assert.equal(slidePosition(0, 3).totalSlides, 5);
});

test("finishing records the last step's time up to now", () => {
  const nowMs = Date.parse("2026-12-17T18:30:00Z");
  const timings = finishTimings({
    stepStartTimes: { 0: "2026-12-17T18:00:00.000Z", 2: "2026-12-17T18:25:30.000Z" },
    stepDurationsSeconds: [600],
    lastStepIndex: 2,
    nowMs,
  });
  assert.equal(timings.started_at, "2026-12-17T18:00:00.000Z");
  assert.equal(timings.ended_at, "2026-12-17T18:30:00.000Z");
  assert.equal(timings.step_durations_seconds.length, 3);
  assert.equal(timings.step_durations_seconds[0], 600);
  assert.equal(timings.step_durations_seconds[2], 270);
});

test("a step's time shows as minutes and seconds, and a skipped step as zero", () => {
  assert.equal(formatStepDuration(270), "4m 30s");
  assert.equal(formatStepDuration(undefined), "0m 0s");
});

test("the saved meal carries the form, with an empty rating as null", () => {
  const timings = { started_at: "a", ended_at: "b", step_durations_seconds: [1, 2] };
  const body = mealPayload({
    versionId: 7,
    timings,
    stepCount: 2,
    form: { session_notes: "Good", rating: "4.5", modifications: "" },
  });
  assert.equal(body.recipe_version, 7);
  assert.equal(body.current_step_index, 2);
  assert.equal(body.rating, 4.5);
  assert.deepEqual(body.photos, []);
  assert.equal(mealPayload({ versionId: 7, timings, stepCount: 2, form: { rating: "" } }).rating, null);
});
