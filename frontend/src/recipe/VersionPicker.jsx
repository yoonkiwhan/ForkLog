/** Buttons for each saved version; shown only when there is more than one. */
export default function VersionPicker({ versions, selectedId, onSelect }) {
  if (versions.length <= 1) return null;
  return (
    <div className="mb-6 pb-4 border-b border-gray-700">
      <h2 className="text-xs font-medium uppercase tracking-wide text-gray-500 mb-2">
        Version
      </h2>
      <div className="flex flex-wrap gap-2">
        {versions.map((v) => (
          <button
            key={v.id}
            onClick={() => onSelect(v.id)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              selectedId === v.id
                ? "bg-amber-900/40 text-amber-200"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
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
