import { useCallback, useMemo, useState } from "react";
import {
  commaList,
  normalizeInitial,
  withItemField,
  withMeta,
  withNewItem,
  withNutrition,
  withoutItem,
} from "./recipeForm.js";

/**
 * The editor's form state and its edits. Each edit is one of the pure helpers
 * in recipeForm.js, so the rules are tested there.
 */
export default function useRecipeForm(initialData) {
  const [data, setData] = useState(() => normalizeInitial(initialData));
  const edit = useCallback((fn) => setData((prev) => fn(prev)), []);

  const actions = useMemo(
    () => ({
      setField: (key, value) => edit((d) => ({ ...d, [key]: value })),
      setMeta: (key, value) => edit((d) => withMeta(d, key, value)),
      addItem: (listKey) => edit((d) => withNewItem(d, listKey)),
      setItemField: (listKey, index, field, value) =>
        edit((d) => withItemField(d, listKey, index, field, value)),
      removeItem: (listKey, index) => edit((d) => withoutItem(d, listKey, index)),
      setCommaList: (key, str) => edit((d) => ({ ...d, [key]: commaList(str) })),
      setNutrition: (key, value) => edit((d) => withNutrition(d, key, value)),
    }),
    [edit]
  );

  return { data, actions };
}
