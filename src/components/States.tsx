export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-[1400px] px-6 py-16 md:px-10 md:py-24 animate-pulse">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="h-4 w-48 bg-[#151515]/10 rounded-xs" />
          <div className="h-16 w-full bg-[#151515]/10 rounded-xs" />
          <div className="h-16 w-4/5 bg-[#151515]/10 rounded-xs" />
          <div className="h-20 w-3/4 bg-[#151515]/8 rounded-xs" />
          <div className="flex gap-4 pt-4">
            <div className="h-12 w-40 bg-[#151515]/12 rounded-xs" />
            <div className="h-12 w-32 bg-[#151515]/8 rounded-xs" />
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="aspect-[3/4] w-full bg-[#151515]/10 rounded-xs" />
        </div>
      </div>
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="mx-auto my-16 max-w-xl border border-[#151515]/15 bg-white p-8 text-center"
    >
      <p className="font-display text-xl font-bold text-[#151515]">Something went wrong</p>
      <p className="mt-2 text-sm text-[#555552]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 rounded-sm bg-[#151515] px-5 py-2.5 text-sm font-semibold text-[#F7F7F5] hover:bg-[#D5FF3F] hover:text-[#151515] transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
