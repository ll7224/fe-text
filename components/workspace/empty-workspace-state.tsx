export function EmptyWorkspaceState() {
  return (
    <div className="workspace-empty-state flex min-h-[24rem] items-center justify-center p-8 text-center">
      <div className="max-w-sm">
        <div className="mx-auto mb-4 h-12 w-12 rounded-2xl border border-slate-200 bg-white/80 shadow-sm" />
        <h2 className="text-lg font-semibold tracking-tight text-slate-950">
          No panels open
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Reopen a panel from the left sidebar to continue.
        </p>
      </div>
    </div>
  );
}
