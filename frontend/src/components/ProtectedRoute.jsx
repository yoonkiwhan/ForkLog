import { useAuth } from "../context/AuthContext";

function Notice({ title, children, onBack }) {
  return (
    <div className="flex flex-col justify-center items-center min-h-[60vh] gap-3 px-4 text-center">
      <h1 className="text-xl font-semibold text-stone-800">{title}</h1>
      <p className="text-stone-500 max-w-md">{children}</p>
      <button
        type="button"
        onClick={onBack}
        className="mt-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
      >
        Back to Taurus Holdings
      </button>
    </div>
  );
}

export default function ProtectedRoute({ children }) {
  const { status, backToTaurus } = useAuth();

  if (status === "admin_only") {
    return (
      <Notice title="ForkLog is for the Taurus Holdings admin" onBack={backToTaurus}>
        Sign in to Taurus Holdings with the admin account to open ForkLog.
      </Notice>
    );
  }
  if (status === "error") {
    return (
      <Notice title="Can't check your sign-in" onBack={backToTaurus}>
        ForkLog couldn't reach the Taurus gateway to check your sign-in. Make sure it's
        running, then try again.
      </Notice>
    );
  }
  if (status !== "ok") {
    return (
      <div className="flex justify-center items-center min-h-[40vh]">
        <p className="text-stone-500">Loading…</p>
      </div>
    );
  }
  return children;
}
