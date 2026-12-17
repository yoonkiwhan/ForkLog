/**
 * Pure helpers for the recipe editor: the starting form, each edit as a new
 * copy of the form, and the payload sent on save. No React, so `npm test` can
 * check them with Node.
 */

export const emptyRecipe = () => ({
  name: "",
  title: "",
  metadata: {},
  ingredients: [],
  steps: [],
  equipment: [],
  notes: [],
  nutrition: null,
  tags: [],
});

/** Copy a recipe (or version) into editable form; string notes become tips. */
export function normalizeInitial(initial) {
  if (!initial) return emptyRecipe();
  return {
    name: initial.name ?? "",
    title: initial.title ?? initial.metadata?.title ?? "",
    metadata: { ...(initial.metadata || {}) },
    ingredients: Array.isArray(initial.ingredients) ? initial.ingredients.map((i) => ({ ...i })) : [],
    steps: Array.isArray(initial.steps) ? initial.steps.map((s) => ({ ...s })) : [],
    equipment: Array.isArray(initial.equipment) ? [...initial.equipment] : [],
    notes: Array.isArray(initial.notes)
      ? initial.notes.map((n) => (typeof n === "string" ? { type: "tip", content: n } : { ...n }))
      : [],
    nutrition: initial.nutrition && typeof initial.nutrition === "object" ? { ...initial.nutrition } : null,
    tags: Array.isArray(initial.tags) ? [...initial.tags] : [],
  };
}

/** Give an item an id like "ing_003" from its position, unless it has one. */
export function ensureId(item, prefix, index) {
  if (item.id) return item;
  return { ...item, id: `${prefix}_${String(index + 1).padStart(3, "0")}` };
}

export const NOTE_TYPES = ["tip", "substitution", "storage", "variation", "warning"];
export const NUTRITION_KEYS = ["calories", "protein_g", "carbs_g", "fat_g", "fiber_g", "sodium_mg"];

const NEW_ITEM = {
  ingredients: (n) =>
    ensureId({ id: "", name: "", quantity: "", unit: "", preparation: "", notes: "", group: "", optional: false }, "ing", n),
  steps: (n) => ensureId({ id: "", order: n + 1, instruction: "", duration_minutes: "", notes: "" }, "step", n),
  notes: () => ({ type: "tip", content: "" }),
};

/** Add a blank ingredient, step or note to the end of its list. */
export function withNewItem(data, listKey) {
  const list = data[listKey];
  return { ...data, [listKey]: [...list, NEW_ITEM[listKey](list.length)] };
}

/** Change one field of one ingredient, step or note. A blank step order means its position. */
export function withItemField(data, listKey, index, field, value) {
  const list = [...data[listKey]];
  list[index] = { ...list[index], [field]: value };
  if (listKey === "steps" && field === "order") {
    list[index].order = value === "" ? index + 1 : Number(value);
  }
  return { ...data, [listKey]: list };
}

export function withoutItem(data, listKey, index) {
  return { ...data, [listKey]: data[listKey].filter((_, i) => i !== index) };
}

/** Set a metadata field; an empty string clears it. */
export function withMeta(data, key, value) {
  return { ...data, metadata: { ...(data.metadata || {}), [key]: value === "" ? undefined : value } };
}

/** "a, b , ,c" → ["a", "b", "c"], for equipment and tags. */
export function commaList(str) {
  return str.split(",").map((s) => s.trim()).filter(Boolean);
}

/** Set one nutrition fact as a number; clearing the last one leaves no nutrition. */
export function withNutrition(data, key, value) {
  const n = data.nutrition ? { ...data.nutrition } : {};
  if (value === "" || value == null) delete n[key];
  else n[key] = Number(value);
  return { ...data, nutrition: Object.keys(n).length ? n : null };
}

const toNumber = (value, parse) =>
  value === "" ? undefined : typeof value === "number" ? value : parse(value);

/** The body saved for the recipe: names filled in, numbers parsed, ids given, empty notes dropped. */
export function recipePayload(data) {
  const metaTitle = data.metadata?.title;
  return {
    name: (data.name || metaTitle || data.title || "Untitled Recipe").trim() || "Untitled Recipe",
    title: (data.title || metaTitle || data.name || "").trim() || (metaTitle || data.name || "Untitled Recipe"),
    metadata: { ...data.metadata, title: metaTitle || data.title || data.name || "Untitled Recipe" },
    ingredients: data.ingredients.map((ing, i) => ({
      ...ensureId(ing, "ing", i),
      quantity: toNumber(ing.quantity, parseFloat),
      optional: !!ing.optional,
    })),
    steps: data.steps.map((step, i) => ({
      ...ensureId(step, "step", i),
      order: typeof step.order === "number" ? step.order : i + 1,
      duration_minutes: toNumber(step.duration_minutes, (v) => parseInt(v, 10)),
    })),
    equipment: data.equipment,
    notes: data.notes.filter((n) => (n.content || "").trim()),
    nutrition: data.nutrition && Object.keys(data.nutrition).length ? data.nutrition : null,
    tags: data.tags,
  };
}
