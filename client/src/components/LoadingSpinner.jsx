export default function LoadingSpinner({ message = 'Loading…', fullPage = false }) {
  const inner = (
    <div className="flex flex-col items-center gap-4">
      <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin" />
      {message && <p className="text-slate-500 text-sm font-medium">{message}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        {inner}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-16">
      {inner}
    </div>
  );
}
