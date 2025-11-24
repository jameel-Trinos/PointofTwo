import { DocumentStatus, StatusStyles } from "@/data/common";
import { toast } from "sonner";
import DeleteModal from "../common/DeleteModal";
import { useState } from "react";

interface ProjectCardcrProps {
  title: string;
  tags?: string[];
  documents?: number;
  status?: keyof typeof StatusStyles | null;
  showViewBtn?: boolean;
  onClick?: () => void;
  onDelete?: () => Promise<void>; // assuming async
}

export default function ProjectCardcr({
  title,
  tags = [],
  documents,
  status,
  showViewBtn = false,
  onClick,
  onDelete,
}: ProjectCardcrProps) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!onDelete) return;
    setIsDeleting(true);
    try {
      await onDelete();
      toast.success("Project deleted", {
        description: `"${title}" has been removed successfully.`,
        style: { borderBottom: "4px solid #ef4444" },
      });
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error("Delete failed:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setIsDeleteModalOpen(false);
  };

  return (
    <>
      <div
        onClick={showViewBtn ? () => {} : onClick}
        className="bg-[#FAFAFA] rounded-md p-4 h-44 w-full flex flex-col shadow-sm hover:shadow-md transition"
      >
        {/* header */}
        <div className="flex justify-between items-start">
          <h4 className="mb-4 text-wrap afacad-subheading1 text-[#434343] whitespace-break-spaces break-words">
            {title}
          </h4>
          {onDelete && (
            <button
              onClick={handleDeleteClick}
              className="opacity-70 hover:opacity-100"
            >
              <img src="/Delete.svg" alt="delete" className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* tags */}
        {tags.length > 0 && (
          <div className="flex gap-2 flex-wrap mb-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* footer */}
        <div className="mt-auto flex items-center text-[10px] text-gray-600 gap-2">
          {status && (
            <span
              className={`w-fit text-xs px-2 py-0.5 border border-[#757575] bg-[#EAEAEA] rounded-full mt-auto ${
                StatusStyles[status] || ""
              }`}
            >
              {DocumentStatus[status as keyof typeof DocumentStatus]}
            </span>
          )}
          {documents !== undefined && (
            <span className="ml-auto">{documents} files</span>
          )}
        </div>

        {/* view-details button */}
        {showViewBtn && (
          <button
            onClick={onClick}
            className="mt-3 w-full h-6 text-[12px] font-medium rounded-xl bg-white text-[#373A45] border border-[#373A45]"
          >
            View details
          </button>
        )}
      </div>

      <DeleteModal
        title={title}
        open={isDeleteModalOpen}
        onClose={handleDeleteCancel}
        isDeleting={isDeleting}
        onDelete={handleDeleteConfirm}
      />
    </>
  );
}
