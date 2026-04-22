export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[200px] gap-3">
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-w-md w-full text-center">
        <p className="text-red-600 font-medium">⚠️ Error</p>
        <p className="text-red-500 text-sm mt-1">{message}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="mt-3 text-sm text-blue-600 hover:underline"
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
