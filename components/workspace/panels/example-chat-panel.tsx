export function ExampleChatPanel() {
  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-violet-100 px-4 py-3 text-sm text-violet-900">
        Team thread preview
      </div>
      <div className="space-y-2 text-sm text-slate-600">
        <p>
          <span className="font-medium text-slate-900">Mina:</span> Mock out the
          playlist panel first.
        </p>
        <p>
          <span className="font-medium text-slate-900">Ken:</span> Sidebar order
          should follow drag order.
        </p>
      </div>
    </div>
  );
}
