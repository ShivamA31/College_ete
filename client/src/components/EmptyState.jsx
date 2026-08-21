export default function EmptyState({ icon = '📭', title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-slate-800 mb-2">{title}</h3>
      {message && <p className="text-slate-500 text-sm max-w-sm mb-6">{message}</p>}
      {action && action}
    </div>
  );
}
