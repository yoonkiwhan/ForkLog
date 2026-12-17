import { ClockIcon } from "../components/icons";
import {
  cookTimes,
  ingredientLine,
  normalizeNotes,
  stepPictures,
  stepText,
  stepTitle,
} from "./cookSession";
import { useScrollHint } from "./useScrollHint";

function ScrollHint() {
  return <p className="mt-2 text-xs text-stone-400 italic shrink-0">Scroll for more</p>;
}

function TimeBlock({ times }) {
  if (!times.length) return null;
  return (
    <div className="w-[220px] px-4 py-3">
      <table className="w-full text-sm font-medium">
        <tbody>
          {times.map(({ label, value }, i) => (
            <tr key={label}>
              {i === 0 && (
                <td rowSpan={times.length} className="w-9 align-middle pr-2 text-stone-400">
                  <ClockIcon className="h-6 w-6 shrink-0" />
                </td>
              )}
              <td className="py-0.5 text-stone-300">{label}</td>
              <td className="py-0.5 text-right tabular-nums text-stone-100">{value} min</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function NotesWithScrollHint({ notes }) {
  const [ref, overflowing] = useScrollHint(notes);
  return (
    <div>
      <h3 className="text-sm font-medium text-stone-300 mb-2">Notes & tips</h3>
      <div ref={ref} className="max-h-40 overflow-y-auto space-y-2 text-stone-100 pr-2">
        <ul className="space-y-2">
          {notes.map((n, i) => (
            <li key={i} className="flex gap-2">
              {n.type && (
                <span className="capitalize text-stone-300 font-medium shrink-0">{n.type}:</span>
              )}
              <span>{n.content ?? n}</span>
            </li>
          ))}
        </ul>
      </div>
      {overflowing && <ScrollHint />}
    </div>
  );
}

/** Slide 0: cook times, equipment and notes. */
export function PrepSlide({ version }) {
  const times = cookTimes(version);
  const equipment = version?.equipment ?? [];
  const notes = normalizeNotes(version?.notes);
  return (
    <div className="space-y-8 max-w-6xl mx-auto text-left w-full">
      <h2 className="text-xl font-semibold text-white">Before you start</h2>
      <div className="flex gap-6 items-start">
        <div className="w-[220px] shrink-0">
          {times.length > 0 && (
            <>
              <h3 className="text-sm font-medium text-stone-300 mb-2">Cook Times</h3>
              <TimeBlock times={times} />
            </>
          )}
        </div>
        <div className="min-w-0 flex-1">
          {equipment.length > 0 && (
            <>
              <h3 className="text-sm font-medium text-stone-300 mb-2">Equipment</h3>
              <ul className="flex flex-wrap gap-2">
                {equipment.map((item, i) => (
                  <li key={i} className="rounded-full bg-stone-700 px-3 py-1 text-sm text-stone-100">
                    {item}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
      {notes.length > 0 && <NotesWithScrollHint notes={notes} />}
    </div>
  );
}

/** Slide 1: the ingredient list, scrolling when long. */
export function IngredientsSlide({ version }) {
  const ingredients = version?.ingredients ?? [];
  const [ref, overflowing] = useScrollHint(ingredients);
  return (
    <div className="flex flex-col flex-1 min-h-0 w-full max-w-6xl mx-auto text-left">
      <h2 className="text-xl font-semibold text-white shrink-0">Ingredients</h2>
      <div className="flex flex-col flex-1 min-h-0 mt-6">
        <h3 className="text-sm font-medium text-stone-300 mb-2 shrink-0">You&apos;ll need</h3>
        <div ref={ref} className="flex-1 min-h-0 overflow-y-auto text-stone-100 pr-2">
          <ul className="space-y-3">
            {ingredients.map((ing, i) => {
              const { measurement, text } = ingredientLine(ing);
              return (
                <li key={ing?.id ?? i} className="flex items-start gap-2">
                  <span className="text-stone-400 select-none">•</span>
                  <span>
                    {measurement && <span className="font-bold text-stone-100">{measurement}</span>}
                    {measurement && text && " "}
                    {text}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        {overflowing && <ScrollHint />}
      </div>
    </div>
  );
}

/** One step: its number, start time, title, instruction and pictures. */
export function StepSlide({ step, stepNumber, totalSteps, stepStartTime }) {
  const title = stepTitle(step);
  const pictures = stepPictures(step);
  return (
    <div className="space-y-6 max-w-6xl mx-auto text-left px-2 w-full">
      <div className="text-sm text-stone-300">
        Step {stepNumber} of {totalSteps}
        {stepStartTime && (
          <span className="ml-2">Started at {new Date(stepStartTime).toLocaleTimeString()}</span>
        )}
      </div>
      {title && <h2 className="text-xl font-semibold text-stone-100">{title}</h2>}
      <p className="text-lg font-light text-stone-100 leading-relaxed">{stepText(step)}</p>
      {pictures.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {pictures.map((url, i) => (
            <img key={i} src={url} alt={`Step ${stepNumber}`} className="rounded-lg max-h-48 object-cover" />
          ))}
        </div>
      )}
    </div>
  );
}
