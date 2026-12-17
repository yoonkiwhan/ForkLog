/**
 * Pure helpers for the recipe page: which version to show first, and the text
 * for ingredients, steps, servings, labels and nutrition. No React and no
 * requests, so `npm test` can check them with Node. Step and ingredient basics
 * are shared with cook mode.
 */
import { ingredientLine } from "../cook/cookSession.js";

/** The version the page opens on: the recipe's latest, else the first listed. */
export function initialVersionId(recipe, versions) {
  return recipe?.latest_version?.id ?? versions?.[0]?.id ?? null;
}

/**
 * One ingredient for the list. A string ingredient is plain text; otherwise
 * whether it has an amount (a quantity or a unit), the bold amount, whether a
 * space follows it, and the rest of the line.
 */
export function ingredientRow(ing) {
  if (typeof ing === "string") {
    return { plain: true, hasAmount: false, measurement: "", spaced: false, text: ing };
  }
  const { measurement, text } = ingredientLine(ing);
  const qty = ing.quantity ?? ing.amount;
  const hasAmount = Boolean((qty !== undefined && qty !== null && qty !== "") || ing.unit);
  return { plain: false, hasAmount, measurement, spaced: Boolean(hasAmount && ing.name), text };
}

/** What follows a step's instruction: " — 5 min" and " (note)" when given. */
export function stepSuffix(step) {
  if (step == null || typeof step !== "object") return "";
  const duration = step.duration_minutes ? ` — ${step.duration_minutes} min` : "";
  const notes = step.notes ? ` (${step.notes})` : "";
  return duration + notes;
}

/** "4 servings", or "1 serving". */
export function servingsLabel(servings) {
  return `${servings} serving${servings !== 1 ? "s" : ""}`;
}

const LABEL_STYLES = {
  difficulty: "bg-violet-100 text-violet-800 border-violet-200 hover:bg-violet-200",
  course: "bg-emerald-900/40 text-emerald-200 border-emerald-800 hover:bg-emerald-900/60",
  cuisine: "bg-amber-900/40 text-amber-200 border-amber-700/50 hover:bg-amber-900/60",
};

/** Difficulty, course and cuisine labels that the version gives, in that order. */
export function recipeLabels(version) {
  const meta = version?.metadata || {};
  return Object.keys(LABEL_STYLES)
    .filter((key) => meta[key])
    .map((key) => ({ key, label: meta[key], className: LABEL_STYLES[key] }));
}

/** Nutrition facts that have a value, as [label, value, unit]. */
export function nutritionRows(nutrition) {
  if (!nutrition || typeof nutrition !== "object") return [];
  return [
    ["Calories", nutrition.calories, "kcal"],
    ["Protein", nutrition.protein_g, "g"],
    ["Carbs", nutrition.carbs_g, "g"],
    ["Fat", nutrition.fat_g, "g"],
    ["Fiber", nutrition.fiber_g, "g"],
    ["Sodium", nutrition.sodium_mg, "mg"],
  ].filter(([, v]) => v != null && v !== "");
}
