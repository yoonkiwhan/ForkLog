import test from "node:test";
import assert from "node:assert/strict";
import {
  ingredientRow,
  initialVersionId,
  nutritionRows,
  recipeLabels,
  servingsLabel,
  stepSuffix,
} from "./recipeView.js";

test("the page opens on the latest version, else the first listed", () => {
  assert.equal(initialVersionId({ latest_version: { id: 9 } }, [{ id: 3 }]), 9);
  assert.equal(initialVersionId({}, [{ id: 3 }, { id: 4 }]), 3);
  assert.equal(initialVersionId({}, []), null);
});

test("an ingredient splits into its amount and the rest of the line", () => {
  assert.deepEqual(ingredientRow("salt to taste"), {
    plain: true, hasAmount: false, measurement: "", spaced: false, text: "salt to taste",
  });
  assert.deepEqual(
    ingredientRow({ quantity: 2, unit: "cups", name: "flour", preparation: "sifted", optional: true }),
    { plain: false, hasAmount: true, measurement: "2 cups", spaced: true, text: "flour, sifted (optional)" }
  );
  assert.deepEqual(ingredientRow({ name: "eggs", note: "room temp" }), {
    plain: false, hasAmount: false, measurement: "", spaced: false, text: "eggs (room temp)",
  });
  // An amount with no name gets no space before the preparation.
  assert.equal(ingredientRow({ quantity: 1, preparation: "diced" }).spaced, false);
});

test("a step's duration and note follow its instruction", () => {
  assert.equal(stepSuffix({ duration_minutes: 5, notes: "covered" }), " — 5 min (covered)");
  assert.equal(stepSuffix({ duration_minutes: 0 }), "");
  assert.equal(stepSuffix("Stir"), "");
});

test("servings read naturally for one or many", () => {
  assert.equal(servingsLabel(1), "1 serving");
  assert.equal(servingsLabel(4), "4 servings");
});

test("labels keep difficulty, course, cuisine order and skip blanks", () => {
  const labels = recipeLabels({ metadata: { cuisine: "thai", difficulty: "easy", course: "" } });
  assert.deepEqual(labels.map((l) => l.label), ["easy", "thai"]);
  assert.deepEqual(recipeLabels(null), []);
});

test("nutrition keeps only facts with a value", () => {
  assert.deepEqual(nutritionRows({ calories: 320, protein_g: 0, fat_g: "", sodium_mg: null }), [
    ["Calories", 320, "kcal"],
    ["Protein", 0, "g"],
  ]);
  assert.deepEqual(nutritionRows(null), []);
});
