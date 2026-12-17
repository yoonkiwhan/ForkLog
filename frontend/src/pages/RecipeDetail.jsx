import { Link, useParams } from "react-router-dom";
import useRecipe from "../recipe/useRecipe.js";
import VersionPicker from "../recipe/VersionPicker.jsx";
import RecipeBody from "../recipe/RecipeBody.jsx";
import RecipeSidebar from "../recipe/RecipeSidebar.jsx";

/** One recipe: pick a version, read it, and start cook mode. */
export default function RecipeDetail() {
  const { slug } = useParams();
  const { recipe, versions, selectedVersionId, selectVersion, versionDetail, loading, error } =
    useRecipe(slug);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-pulse text-stone-400">Loading…</div>
      </div>
    );
  }
  if (error || !recipe) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3">
        {error || "Recipe not found"}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Link to="/" className="text-stone-400 hover:text-stone-600 text-sm">
          ← Recipes
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr,280px]">
        <div className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
          <VersionPicker
            versions={versions}
            selectedId={selectedVersionId}
            onSelect={selectVersion}
          />
          {versionDetail ? (
            <RecipeBody version={versionDetail} />
          ) : (
            <div className="animate-pulse text-stone-400">Loading version…</div>
          )}
        </div>
        <RecipeSidebar slug={slug} version={versionDetail} />
      </div>
    </div>
  );
}
