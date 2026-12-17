import { PersonIcon } from "../components/icons.jsx";
import {
  normalizeNotes,
  sortSteps,
  stepPictures,
  stepText,
  stepTitle,
} from "../cook/cookSession.js";
import { ingredientRow, servingsLabel, stepSuffix } from "./recipeView.js";

/** The main card of a recipe version: title, ingredients, steps, notes, equipment, tags. */
export default function RecipeBody({ version }) {
  const servings = version.metadata?.servings;
  return (
    <>
      <TitleBlock version={version} />
      <section className="mb-6">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className="text-sm font-medium text-stone-500">Ingredients</h3>
          {servings != null && (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-stone-100 px-2 py-1 text-xs font-medium text-stone-700">
              <PersonIcon className="h-3.5 w-3.5 shrink-0" />
              {servingsLabel(servings)}
            </span>
          )}
        </div>
        <IngredientList ingredients={version.ingredients} />
      </section>
      <section className="mb-6">
        <h3 className="text-sm font-medium text-stone-500 mb-2">Steps</h3>
        <StepList steps={version.steps} />
      </section>
      <NotesList notes={version.notes} />
      <ChipSection title="Equipment" items={version.equipment} chipClass="bg-stone-100 px-3 py-1 text-sm text-stone-600" list />
      <ChipSection title="Tags" items={version.tags} chipClass="bg-amber-50 text-amber-800 px-3 py-1 text-sm font-medium" />
    </>
  );
}

function TitleBlock({ version }) {
  const title = version?.title || version?.metadata?.title;
  const description = version?.metadata?.description;
  if (!title && !description) return null;
  return (
    <section className="mb-6 pb-6 border-b border-stone-100">
      {title && (
        <h2 className="font-display font-semibold text-2xl text-stone-800 mb-3">
          {title}
        </h2>
      )}
      {description && <p className="text-stone-600 text-sm mb-4">{description}</p>}
    </section>
  );
}

function IngredientList({ ingredients }) {
  if (!ingredients?.length) return null;
  return (
    <ul className="space-y-2">
      {ingredients.map((ing, i) => {
        const row = ingredientRow(ing);
        if (row.plain) {
          return (
            <li key={i} className="text-stone-600">
              {row.text}
            </li>
          );
        }
        return (
          <li key={ing.id ?? i} className="flex items-start gap-2 text-stone-600">
            <span className="text-stone-400 select-none">•</span>
            <span>
              {row.hasAmount && (
                <span className="font-bold text-stone-800">{row.measurement}</span>
              )}
              {row.spaced && " "}
              {row.text}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function StepList({ steps }) {
  if (!steps?.length) return null;
  return (
    <ol className="space-y-4">
      {sortSteps(steps).map((s, i) => {
        const title = stepTitle(s);
        const number = s.order ?? i + 1;
        const pictures = stepPictures(s);
        return (
          <li key={s.id ?? i} className="flex gap-3">
            <span className="flex-shrink-0 w-7 h-7 rounded-full bg-amber-100 text-amber-800 text-sm font-medium flex items-center justify-center">
              {number}
            </span>
            <div className="text-stone-600 min-w-0">
              {title && <div className="font-medium text-stone-800 mb-0.5">{title}</div>}
              <span>
                {stepText(s)}
                {stepSuffix(s)}
              </span>
              {pictures.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {pictures.map((url, j) => (
                    <img
                      key={j}
                      src={url}
                      alt={title || `Step ${number}`}
                      className="rounded-lg max-h-32 object-cover"
                    />
                  ))}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function NotesList({ notes }) {
  if (!notes?.length) return null;
  return (
    <section className="mb-6">
      <h3 className="text-sm font-medium text-stone-500 mb-2">Notes & tips</h3>
      <ul className="space-y-2">
        {normalizeNotes(notes).map((n, i) => (
          <li key={i} className="flex gap-2 text-sm text-stone-600">
            {n.type && (
              <span className="capitalize text-stone-400 font-medium shrink-0">{n.type}:</span>
            )}
            <span>{n.content ?? n}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Equipment (a list) and tags (plain chips) share one look. */
function ChipSection({ title, items, chipClass, list = false }) {
  if (!items?.length) return null;
  const Wrap = list ? "ul" : "div";
  const Chip = list ? "li" : "span";
  return (
    <section className="mb-6">
      <h3 className="text-sm font-medium text-stone-500 mb-2">{title}</h3>
      <Wrap className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <Chip key={i} className={`rounded-full ${chipClass}`}>
            {item}
          </Chip>
        ))}
      </Wrap>
    </section>
  );
}
