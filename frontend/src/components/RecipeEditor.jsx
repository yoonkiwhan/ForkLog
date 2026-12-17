import useRecipeForm from "../recipe/useRecipeForm.js";
import { emptyRecipe, normalizeInitial, recipePayload } from "../recipe/recipeForm.js";
import {
  BasicsSection,
  CommaListSection,
  IngredientsSection,
  NotesSection,
  NutritionSection,
  StepsSection,
} from "../recipe/editorSections.jsx";

/** The recipe form used by Create and Import. `onSubmit` gets the saved payload. */
export default function RecipeEditor({ initialData, onSubmit, submitLabel = "Save recipe", onCancel, loading = false }) {
  const { data, actions } = useRecipeForm(initialData);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(recipePayload(data));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <BasicsSection data={data} actions={actions} />
      <IngredientsSection ingredients={data.ingredients} actions={actions} />
      <StepsSection steps={data.steps} actions={actions} />
      <CommaListSection title="Equipment" field="equipment" values={data.equipment} placeholder="stand mixer, 9x13 pan, parchment paper" actions={actions} />
      <NotesSection notes={data.notes} actions={actions} />
      <CommaListSection title="Tags" field="tags" values={data.tags} placeholder="family-favorite, quick-weeknight" actions={actions} />
      <NutritionSection nutrition={data.nutrition} actions={actions} />

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-amber-500 text-white font-medium py-2.5 px-5 hover:bg-amber-600 disabled:opacity-50"
        >
          {loading ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-xl border border-stone-200 px-5 py-2.5 font-medium text-stone-600 hover:bg-stone-50">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export { normalizeInitial, emptyRecipe };
