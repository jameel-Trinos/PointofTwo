import {
  FaArrowLeft,
  FaCheckCircle,
  FaExclamationTriangle,
  FaPlusCircle,
} from "react-icons/fa";

type Suggestion = {
  title: string;
  subtitle: string;
  content: string;
  heading: string;
  date: string;
};

type SuggestionDetailViewProps = {
  type: "resolved" | "unresolved" | "new";
  count: number;
  suggestions: Suggestion[];
  onBack: () => void;
};

const SuggestionDetailView = ({
  type,
  count,
  suggestions,
  onBack,
}: SuggestionDetailViewProps) => {
  const getMeta = () => {
    switch (type) {
      case "resolved":
        return {
          label: "Resolved Suggestions",
          badgeColor: "bg-green-100 text-green-700",
          icon: <FaCheckCircle className="text-green-500" />,
        };
      case "unresolved":
        return {
          label: "Unresolved Suggestions",
          badgeColor: "bg-yellow-100 text-yellow-800",
          icon: <FaExclamationTriangle className="text-yellow-500" />,
        };
      case "new":
        return {
          label: "New Concerns",
          badgeColor: "bg-red-100 text-red-600",
          icon: <FaPlusCircle className="text-red-500" />,
        };
    }
  };

  const { label, badgeColor, icon } = getMeta();

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center text-xl font-bold"
          >
            <FaArrowLeft />
          </button>
          <h2 className="text-lg font-semibold">{label}</h2>
        </div>

        <span
          className={`text-sm px-3 py-1 rounded-full inline-flex items-center gap-1 font-medium ${badgeColor}`}
        >
          {icon}
          {count}
        </span>
      </div>

      <hr className="border-t border-gray-200 mb-4" />

      <div className="flex flex-col lg:flex-col sm:flex-row sm:overflow-x-auto gap-4">
        {suggestions.map((s, idx) => (
          <div
            key={idx}
            className="min-w-[200px] flex-shrink-0 sm:w-[48%] lg:w-full p-4 rounded-xl bg-gray-50 border"
          >
            <h3 className="font-semibold text-sm">{s.title}</h3>
            <p className="text-xs text-gray-500 mb-6">{s.subtitle}</p>
            <p className="text-sm mt-2 text-gray-700 mb-6">{s.content}</p>
            <p className="text-sm mt-2 text-gray-700">{s.heading}</p>
            <p className="text-green-600 text-sm mt-3">{s.date}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SuggestionDetailView;
