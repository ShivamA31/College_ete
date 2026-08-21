/** Skeleton card for loading state */
export default function SkeletonCard() {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">
      <div className="h-1.5 w-full skeleton" />
      <div className="p-5 space-y-3">
        <div className="flex justify-between">
          <div className="h-5 w-20 rounded-full skeleton" />
          <div className="h-5 w-28 rounded-full skeleton" />
        </div>
        <div className="h-6 w-3/4 rounded skeleton" />
        <div className="h-4 w-full rounded skeleton" />
        <div className="h-4 w-2/3 rounded skeleton" />
        <div className="h-4 w-1/2 rounded skeleton" />
        <div className="h-2 w-full rounded-full skeleton mt-2" />
        <div className="flex gap-2 mt-4">
          <div className="h-9 flex-1 rounded-lg skeleton" />
          <div className="h-9 w-20 rounded-lg skeleton" />
        </div>
      </div>
    </div>
  );
}
