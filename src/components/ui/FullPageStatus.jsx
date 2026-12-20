export function FullPageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-light">
      <p className="text-sm text-gray-500" role="status">
        Chargement...
      </p>
    </div>
  );
}

export function FullPageError({ message, onRetry }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg-light px-6 text-center">
      <p className="max-w-sm text-sm text-gray-700" role="alert">
        {message}
      </p>
      <button
        className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-dark transition-colors hover:bg-accent-hover"
        onClick={onRetry}
        type="button"
      >
        Réessayer
      </button>
    </div>
  );
}
