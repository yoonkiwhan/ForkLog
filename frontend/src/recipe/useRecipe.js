import { useEffect, useState } from "react";
import { api } from "../api";
import { initialVersionId } from "./recipeView.js";

/**
 * Loads a recipe and its versions, and the detail of whichever version is
 * picked. The latest version comes with the recipe, so picking it costs no
 * request.
 */
export default function useRecipe(slug) {
  const [recipe, setRecipe] = useState(null);
  const [versions, setVersions] = useState([]);
  const [selectedVersionId, setSelectedVersionId] = useState(null);
  const [versionDetail, setVersionDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) return;
    Promise.all([api.recipes.get(slug), api.versions.list(slug)])
      .then(([r, v]) => {
        setRecipe(r);
        setVersions(v);
        setSelectedVersionId(initialVersionId(r, v));
        setVersionDetail(r.latest_version ?? null);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [slug]);

  const latestId = recipe?.latest_version?.id;
  useEffect(() => {
    if (!slug || !selectedVersionId) return;
    if (latestId === selectedVersionId) {
      setVersionDetail(recipe.latest_version);
      return;
    }
    api.versions
      .get(slug, selectedVersionId)
      .then(setVersionDetail)
      .catch(() => setVersionDetail(null));
  }, [slug, selectedVersionId, latestId]);

  return {
    recipe,
    versions,
    selectedVersionId,
    selectVersion: setSelectedVersionId,
    versionDetail,
    loading,
    error,
  };
}
