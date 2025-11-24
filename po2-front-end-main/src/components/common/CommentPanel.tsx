import React, { useState } from "react";
import { ArrowLeft, Edit2, Trash2, ArrowRight, Filter } from "lucide-react";
import { toast } from "sonner";

type Comment = {
  id: number;
  author: string;
  initials: string;
  message: string;
  timestamp: string;
  editable: boolean;
  tag?: string;
};

type CommentPanelProps = {
  mode: "review" | "edit";
};

const CommentPanel: React.FC<CommentPanelProps> = ({ mode }) => {
  const [comments, setComments] = useState<Comment[]>([
    {
      id: 1,
      author: "You",
      initials: "Y",
      message:
        "→ Please review page 12, 13 and 14. The tables seem to be repetitive.",
      timestamp: "05 March, 2025 | 12:04 pm",
      editable: true,
    },
    {
      id: 2,
      author: "Jerold Mathew",
      initials: "JM",
      message:
        "→ Kindly clarify the assumptions used in the projections on page 10. It’s unclear whether these are based on historical data or forward-looking estimates.",
      timestamp: "07 March, 2025 | 11:12 am",
      editable: false,
      tag: "Regulatory body",
    },
  ]);

  const handleDelete = (id: number) => {
    setComments((prev) => prev.filter((comment) => comment.id !== id));
    toast.error("Comment deleted", {
      style: {
        borderBottom: "4px solid #ef4444",
      },
      icon: "🗑️",
    });
  };

  const isReview = mode === "review";

  return (
    <div className="h-full w-[30%] flex flex-col bg-white rounded-l-xl p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <button className="p-2 rounded hover:bg-gray-100">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-lg font-semibold text-green-600">
            {isReview ? "Review comments" : "Comments"}
          </h2>
        </div>
        {isReview && (
          <button className="flex items-center gap-1 text-sm border px-2 py-1 rounded-lg hover:bg-gray-100">
            <Filter size={14} /> Sort by
          </button>
        )}
      </div>

      <hr className="border-t border-gray-200 mb-4" />

      {/* Comments */}
      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="bg-gray-50 p-4 rounded-lg shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-orange-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium">
                  {comment.initials}
                </div>
                <span className="font-medium text-sm">{comment.author}</span>
              </div>
              {mode === "edit" && comment.editable && (
                <div className="flex gap-2 text-gray-500">
                  <button className="hover:text-gray-800">
                    <Edit2 size={16} />
                  </button>
                  <button
                    className="hover:text-red-600"
                    onClick={() => handleDelete(comment.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>

            <p className="mt-3 text-sm text-gray-700 whitespace-pre-line">
              {comment.message}
            </p>

            <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
              <p>{comment.timestamp}</p>
              {comment.tag && (
                <span className="border text-gray-600 text-xs px-3 py-0.5 rounded-full">
                  {comment.tag}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Spacer */}
      <div className="flex-grow" />

      {/* Bottom Button */}
      <div className="pt-4">
        {isReview ? (
          <button className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-green-500 to-teal-500 text-white font-medium py-2 rounded-lg hover:opacity-90">
            Return for revisions <ArrowRight size={16} />
          </button>
        ) : (
          <button
            className="w-full text-gray-700 border rounded-lg py-2 hover:bg-gray-100"
            onClick={() =>
              toast.success("Comments saved successfully!", {
                icon: "💾",
                style: {
                  borderBottom: "4px solid #22c55e",
                },
              })
            }
          >
            Save comments
          </button>
        )}
      </div>
    </div>
  );
};

export default CommentPanel;
