import test from "node:test";
import assert from "node:assert/strict";
import {
  commaList,
  emptyRecipe,
  normalizeInitial,
  recipePayload,
  withItemField,
  withMeta,
  withNewItem,
  withNutrition,
  withoutItem,
} from "./recipeForm.js";

test("a recipe opens in the editor with string notes as tips", () => {
  const form = normalizeInitial({ name: "Soup", metadata: { title: "Tomato soup" }, notes: ["Add basil"] });
  assert.equal(form.title, "Tomato soup");
  assert.deepEqual(form.notes, [{ type: "tip", content: "Add basil" }]);
  assert.deepEqual(normalizeInitial(null), emptyRecipe());
});

test("new ingredients and steps get ids from their position", () => {
  let form = withNewItem(emptyRecipe(), "ingredients");
  form = withNewItem(form, "ingredients");
  assert.deepEqual(form.ingredients.map((i) => i.id), ["ing_001", "ing_002"]);
  form = withNewItem(form, "steps");
  assert.equal(form.steps[0].id, "step_001");
  assert.equal(form.steps[0].order, 1);
  form = withNewItem(form, "notes");
  assert.deepEqual(form.notes, [{ type: "tip", content: "" }]);
});

test("edits change one item and leave the rest", () => {
  let form = withNewItem(withNewItem(emptyRecipe(), "steps"), "steps");
  form = withItemField(form, "steps", 1, "order", "");
  assert.equal(form.steps[1].order, 2);
  form = withItemField(form, "steps", 0, "order", "5");
  assert.equal(form.steps[0].order, 5);
  form = withoutItem(form, "steps", 0);
  assert.deepEqual(form.steps.map((s) => s.id), ["step_002"]);
});

test("clearing a metadata field removes its value", () => {
  const form = withMeta(withMeta(emptyRecipe(), "servings", 4), "servings", "");
  assert.equal(form.metadata.servings, undefined);
});

test("comma lists drop blanks and spaces", () => {
  assert.deepEqual(commaList(" pan, , mixer ,"), ["pan", "mixer"]);
});

test("nutrition is numbers, and empty once the last fact is cleared", () => {
  let form = withNutrition(emptyRecipe(), "calories", "320");
  assert.deepEqual(form.nutrition, { calories: 320 });
  form = withNutrition(form, "calories", "");
  assert.equal(form.nutrition, null);
});

test("the saved payload fills names, parses numbers and drops empty notes", () => {
  const payload = recipePayload({
    ...emptyRecipe(),
    title: "Cookies",
    ingredients: [{ name: "flour", quantity: "2.5" }, { name: "salt", quantity: "" }],
    steps: [{ instruction: "Mix", duration_minutes: "10" }, { id: "s9", order: 7, instruction: "Bake", duration_minutes: "" }],
    notes: [{ type: "tip", content: "  " }, { type: "tip", content: "Chill" }],
  });
  assert.equal(payload.name, "Cookies");
  assert.equal(payload.metadata.title, "Cookies");
  assert.deepEqual(payload.ingredients.map((i) => [i.id, i.quantity, i.optional]), [
    ["ing_001", 2.5, false],
    ["ing_002", undefined, false],
  ]);
  assert.deepEqual(payload.steps.map((s) => [s.id, s.order, s.duration_minutes]), [
    ["step_001", 1, 10],
    ["s9", 7, undefined],
  ]);
  assert.deepEqual(payload.notes, [{ type: "tip", content: "Chill" }]);
  assert.equal(recipePayload(emptyRecipe()).name, "Untitled Recipe");
});
