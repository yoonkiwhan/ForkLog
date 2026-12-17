/** Buttons for each saved version; shown only when there is more than one. */
export default function VersionPicker({ versions, selectedId, onSelect }) {
  if (versions.length <= 1) return null;
  return (
    <div className="mb-6 pb-4 border-b border-stone-100">
      <h2 className="text-xs font-medium uppercase tracking-wide text-stone-400 mb-2">
        Version
      </h2>
      <div className="flex flex-wrap gap-2">
        {versions.map((v) => (
          <button
            key={v.id}
            onClick={() => onSelect(v.id)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              selectedId === v.id
                ? "bg-amber-100 text-amber-800"
                : "bg-stone-100 text-stone-600 hover:bg-stone-200"
            }`}
          >
            v{v.version_number}
            {v.message && ` – ${v.message}`}
          </button>
        ))}
      </div>
    </div>
  );
}
