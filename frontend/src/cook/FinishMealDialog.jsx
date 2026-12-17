import { api } from "../api";
import { formatStepDuration, mealPayload } from "./cookSession";

export const EMPTY_FINISH_FORM = { session_notes: "", rating: "", modifications: "" };
const FIELD =
  "w-full rounded-lg border border-stone-600 bg-stone-900 px-3 py-2 text-stone-200 placeholder-stone-500 focus:border-amber-500 focus:outline-none";
const LABEL = "block text-sm font-medium text-stone-300 mb-1";

/**
 * Shown after the last step: time per step, notes, rating and changes. Saves
 * the meal, then calls `onSaved`. The page keeps `form`, so what was typed is
 * still there if the dialog is cancelled and opened again.
 */
export default function FinishMealDialog({
  slug,
  versionId,
  stepCount,
  timings,
  form,
  setForm,
  onCancel,
  onSaved,
}) {
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const setField = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await api.meals.create(slug, mealPayload({ versionId, timings, stepCount, form }));
      onSaved();
    } catch (err) {
      setSaveError(err.message || "Failed to save meal");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center bg-black/60 p-4"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="finish-dialog-title"
    >
      <div
        className="rounded-xl bg-stone-800 border border-stone-600 p-6 shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="finish-dialog-title" className="text-lg font-semibold text-white mb-4">
          Save meal
        </h2>
        <div className="space-y-4 mb-6">
          <div>
            <span className="text-sm font-medium text-stone-300 block mb-1">Time per step</span>
            <div className="text-sm text-stone-400 space-y-0.5">
              {timings.step_durations_seconds.map((sec, i) => (
                <div key={i}>
                  Step {i + 1}: {formatStepDuration(sec)}
                </div>
              ))}
            </div>
          </div>
          <div>
            <label className={LABEL}>Notes</label>
            <textarea
              value={form.session_notes}
              onChange={setField("session_notes")}
              rows={2}
              className={FIELD}
              placeholder="How did it go?"
            />
          </div>
          <div>
            <label className={LABEL}>Rating (1–5)</label>
            <input
              type="number"
              min={1}
              max={5}
              step={0.5}
              value={form.rating}
              onChange={setField("rating")}
              className={FIELD}
              placeholder="Optional"
            />
          </div>
          <div>
            <label className={LABEL}>Modifications</label>
            <textarea
              value={form.modifications}
              onChange={setField("modifications")}
              rows={2}
              className={FIELD}
              placeholder="Any changes you made?"
            />
          </div>
        </div>
        {saveError && <p className="text-red-400 text-sm mb-3">{saveError}</p>}
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-stone-500 px-4 py-2 text-sm font-medium text-stone-200 hover:bg-stone-700"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={save}
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? "Saving…" : "Save meal"}
          </button>
        </div>
      </div>
    </div>
  );
}
