import { NOTE_TYPES, NUTRITION_KEYS } from "./recipeForm.js";

export const inputCls =
  "w-full rounded-lg border border-stone-200 px-3 py-2 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-400";
const labelCls = "block text-sm font-medium text-stone-600 mb-1";
const sectionCls = "space-y-3";
const smallInput = "rounded border border-stone-200 px-2 py-1 text-sm";
const intOrBlank = (v) => (v ? parseInt(v, 10) : "");

function Section({ title, onAdd, children }) {
  return (
    <section className={sectionCls}>
      {onAdd ? (
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-stone-800">{title}</h3>
          <button type="button" onClick={onAdd} className="text-sm text-amber-600 hover:underline">
            + Add
          </button>
        </div>
      ) : (
        <h3 className="font-semibold text-stone-800">{title}</h3>
      )}
      {children}
    </section>
  );
}

function RemoveButton({ onClick }) {
  return (
    <button type="button" onClick={onClick} className="text-red-500 hover:underline text-sm">
      Remove
    </button>
  );
}

function NumberField({ label, value, onChange }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <input
        type="number"
        min={label === "Servings" ? 1 : 0}
        value={value ?? ""}
        onChange={(e) => onChange(intOrBlank(e.target.value))}
        className={inputCls}
      />
    </div>
  );
}

export function BasicsSection({ data, actions }) {
  const meta = data.metadata || {};
  return (
    <Section title="Basics">
      <div>
        <label className={labelCls}>Recipe name</label>
        <input
          type="text"
          value={data.name || ""}
          onChange={(e) => actions.setField("name", e.target.value)}
          placeholder="e.g. Chocolate Chip Cookies"
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>Title (display)</label>
        <input
          type="text"
          value={data.title || meta.title || ""}
          onChange={(e) => {
            actions.setField("title", e.target.value);
            actions.setMeta("title", e.target.value);
          }}
          placeholder="Same as name or custom"
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>Description</label>
        <textarea
          value={meta.description || ""}
          onChange={(e) => actions.setMeta("description", e.target.value)}
          placeholder="Short description"
          className={inputCls}
          rows={2}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Servings" value={meta.servings} onChange={(v) => actions.setMeta("servings", v)} />
        <div>
          <label className={labelCls}>Difficulty</label>
          <select
            value={meta.difficulty || ""}
            onChange={(e) => actions.setMeta("difficulty", e.target.value)}
            className={inputCls}
          >
            <option value="">—</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
        <NumberField label="Prep (min)" value={meta.prep_time_minutes} onChange={(v) => actions.setMeta("prep_time_minutes", v)} />
        <NumberField label="Cook (min)" value={meta.cook_time_minutes} onChange={(v) => actions.setMeta("cook_time_minutes", v)} />
      </div>
    </Section>
  );
}

export function IngredientsSection({ ingredients, actions }) {
  const set = (i, field, value) => actions.setItemField("ingredients", i, field, value);
  const textInput = (ing, i, field, placeholder, width) => (
    <input
      type="text"
      value={ing[field] ?? ""}
      onChange={(e) => set(i, field, e.target.value)}
      placeholder={placeholder}
      className={`${width} ${smallInput}`}
    />
  );
  return (
    <Section title="Ingredients" onAdd={() => actions.addItem("ingredients")}>
      <ul className="space-y-2">
        {ingredients.map((ing, i) => (
          <li key={i} className="flex flex-wrap items-start gap-2 rounded-lg border border-stone-100 bg-stone-50/50 p-2">
            {textInput(ing, i, "quantity", "Qty", "w-16")}
            {textInput(ing, i, "unit", "Unit", "w-20")}
            {textInput(ing, i, "name", "Name", "min-w-[140px] flex-1")}
            {textInput(ing, i, "preparation", "Prep", "w-24")}
            <label className="flex items-center gap-1 text-sm text-stone-500">
              <input type="checkbox" checked={!!ing.optional} onChange={(e) => set(i, "optional", e.target.checked)} />
              Optional
            </label>
            <RemoveButton onClick={() => actions.removeItem("ingredients", i)} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function StepsSection({ steps, actions }) {
  const set = (i, field, value) => actions.setItemField("steps", i, field, value);
  return (
    <Section title="Steps" onAdd={() => actions.addItem("steps")}>
      <ul className="space-y-3">
        {steps.map((step, i) => (
          <li key={i} className="rounded-lg border border-stone-100 bg-stone-50/50 p-3">
            <div className="flex justify-between gap-2 mb-2">
              <span className="text-sm font-medium text-stone-500">Step {i + 1}</span>
              <RemoveButton onClick={() => actions.removeItem("steps", i)} />
            </div>
            <textarea
              value={step.instruction ?? ""}
              onChange={(e) => set(i, "instruction", e.target.value)}
              placeholder="Instruction"
              className={`${inputCls} text-sm`}
              rows={2}
            />
            <input
              type="number"
              min={0}
              value={step.duration_minutes ?? ""}
              onChange={(e) => set(i, "duration_minutes", e.target.value)}
              placeholder="Duration (min)"
              className={`mt-2 w-24 ${smallInput}`}
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function NotesSection({ notes, actions }) {
  const set = (i, field, value) => actions.setItemField("notes", i, field, value);
  return (
    <Section title="Notes & tips" onAdd={() => actions.addItem("notes")}>
      <ul className="space-y-2">
        {notes.map((note, i) => (
          <li key={i} className="flex gap-2">
            <select
              value={note.type || "tip"}
              onChange={(e) => set(i, "type", e.target.value)}
              className={`w-32 ${smallInput}`}
            >
              {NOTE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t[0].toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={note.content ?? ""}
              onChange={(e) => set(i, "content", e.target.value)}
              placeholder="Content"
              className={`flex-1 ${smallInput}`}
            />
            <RemoveButton onClick={() => actions.removeItem("notes", i)} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Equipment or tags, typed as one comma-separated line. */
export function CommaListSection({ title, field, values, placeholder, actions }) {
  return (
    <Section title={title}>
      <input
        type="text"
        value={(values || []).join(", ")}
        onChange={(e) => actions.setCommaList(field, e.target.value)}
        placeholder={placeholder}
        className={inputCls}
      />
    </Section>
  );
}

export function NutritionSection({ nutrition, actions }) {
  return (
    <Section title="Nutrition (per serving)">
      <div className="grid grid-cols-2 gap-3">
        {NUTRITION_KEYS.map((key) => (
          <div key={key}>
            <label className={labelCls}>{key.replace("_", " ")}</label>
            <input
              type="number"
              min={0}
              step={key.includes("_g") ? 0.1 : 1}
              value={nutrition?.[key] ?? ""}
              onChange={(e) => actions.setNutrition(key, e.target.value)}
              className={inputCls}
            />
          </div>
        ))}
      </div>
    </Section>
  );
}
