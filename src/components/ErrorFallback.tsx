import { Button } from "@/components/ui/button";

interface ErrorFallbackProps {
  error: Error;
  resetErrorBoundary: () => void;
}

const ErrorFallback = ({ error, resetErrorBoundary }: ErrorFallbackProps) => (
  <div className="flex flex-col items-center justify-center min-h-screen p-4" role="alert">
    <div className="text-center max-w-md">
      <h2 className="text-2xl font-bold text-red-600 mb-4">Something went wrong</h2>
      <pre className="text-sm text-gray-600 bg-gray-100 p-4 rounded mb-4 overflow-auto">
        {error.message}
      </pre>
      <Button onClick={resetErrorBoundary} variant="default">
        Try again
      </Button>
    </div>
  </div>
);

export default ErrorFallback;