import { Link } from "react-router-dom";
import { ClockIcon } from "../components/icons.jsx";
import { cookTimes } from "../cook/cookSession.js";
import { nutritionRows, recipeLabels } from "./recipeView.js";

/** The right-hand column: labels, times, nutrition and the way into cook mode. */
export default function RecipeSidebar({ slug, version }) {
  const labels = recipeLabels(version);
  const times = version ? cookTimes(version) : [];
  const nutrition = nutritionRows(version?.nutrition);
  return (
    <div className="space-y-6 flex flex-col items-center">
      {labels.length > 0 && <Labels labels={labels} />}
      {times.length > 0 && (
        <div className="flex justify-center">
          <TimeBlock times={times} />
        </div>
      )}
      {nutrition.length > 0 && (
        <div className="flex justify-center">
          <NutritionLabel rows={nutrition} />
        </div>
      )}
      <div className="space-y-4">
        <Link
          to={`/recipes/${slug}/cook`}
          className="block w-full rounded-xl bg-amber-500 text-white font-medium text-center py-3 px-4 hover:bg-amber-600 transition-colors"
        >
          Start cooking (with AI)
        </Link>
        <p className="text-xs text-stone-400">
          Cook mode uses the latest version and the AI to guide you
          step-by-step.
        </p>
      </div>
    </div>
  );
}

function Labels({ labels }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5 w-[220px]">
      {labels.map(({ label, key, className }) => (
        <span
          key={key}
          className={`inline-block rounded-md border px-2 py-1 text-xs font-medium capitalize transition-colors ${className}`}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

function TimeBlock({ times }) {
  return (
    <div className="w-[220px] rounded-xl border-2 border-stone-200 bg-stone-50 px-4 py-3 text-stone-700 shadow-sm hover:border-stone-300 hover:bg-stone-100/80 transition-colors">
      <table className="w-full text-sm font-medium">
        <tbody>
          {times.map(({ label, value }, i) => (
            <tr key={label}>
              {i === 0 && (
                <td rowSpan={times.length} className="w-9 align-middle pr-2 text-stone-500">
                  <ClockIcon className="h-6 w-6 shrink-0" />
                </td>
              )}
              <td className="py-0.5 text-stone-600">{label}</td>
              <td className="py-0.5 text-right tabular-nums">{value} min</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function NutritionLabel({ rows }) {
  return (
    <div className="rounded border-2 border-stone-800 p-3 w-[220px] bg-white shadow-sm">
      <div className="border-b-2 border-stone-800 pb-1 mb-2">
        <p className="text-xl font-bold tracking-tight leading-none">Nutrition Facts</p>
      </div>
      <p className="text-xs font-semibold text-stone-600 mb-2">Per serving</p>
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([label, value, unit]) => (
            <tr key={label} className="border-b border-stone-200 last:border-0">
              <td className="py-0.5 pr-2 text-stone-600">{label}</td>
              <td className="py-0.5 text-right font-bold text-stone-800 tabular-nums">
                {value}
                {unit}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
