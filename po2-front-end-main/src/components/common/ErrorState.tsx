import { AlertCircle } from "lucide-react";

type ErrorStateProps = {
  error: string;
  refetch: () => void;
};
const ErrorState = ({ error, refetch }: ErrorStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        Failed to load projects
      </h3>
      <p className="text-gray-500 mb-4">
        {error || "An unexpected error occurred"}
      </p>
      <button
        onClick={() => refetch()}
        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
      >
        Try Again
      </button>
    </div>
  );
};

export default ErrorState;
