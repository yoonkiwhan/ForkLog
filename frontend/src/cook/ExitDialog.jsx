/** "Are you sure you wish to stop cooking?" */
export default function ExitDialog({ onKeepCooking, onStop }) {
  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center bg-black/60"
      onClick={onKeepCooking}
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-dialog-title"
    >
      <div
        className="rounded-xl bg-gray-800 border border-gray-600 p-6 shadow-xl max-w-sm mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="exit-dialog-title" className="text-lg font-semibold text-white mb-3">
          Are you sure you wish to stop cooking?
        </h2>
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onKeepCooking}
            className="rounded-lg border border-gray-500 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-gray-700"
          >
            Keep cooking
          </button>
          <button
            type="button"
            onClick={onStop}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
          >
            Yes, stop
          </button>
        </div>
      </div>
    </div>
  );
}
