import { useState } from "react";
import { DocumentStatus, StatusStyles } from "@/data/common";
import DeleteModal from "../common/DeleteModal"; // Adjust the import path as needed

interface ProjectCardProps {
  title: string;
  tags: string[];
  status: keyof typeof StatusStyles | null; // Use keyof typeof StatusStyles to ensure valid status
  onDelete?: () => void;
  onClick?: () => void;
}

export default function ProjectCard({
  title,
  tags,
  status,
  onDelete,
  onClick,
}: ProjectCardProps) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteClick = () => {
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!onDelete) return;

    setIsDeleting(true);
    try {
      await onDelete();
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
        onClick={onClick}
        // className="relative bg-[#FAFAFA] rounded-sm p-4 min-h-[100px] flex flex-col overflow-hidden cursor-pointer hover:shadow transition w-full"
        className="bg-[#FAFAFA] rounded-md p-4 h-44 w-full flex flex-col shadow-sm hover:shadow-md transition"
      >
        {/* Delete Button */}
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation(); // Prevent triggering onClick
              handleDeleteClick();
            }}
            className="absolute top-2 right-2 z-10 hover:bg-gray-200 rounded-full p-1 transition-colors"
          >
            <img src="/Delete.svg" alt="delete" className="w-4 h-4" />
          </button>
        )}

        {/* Title */}
        <h4 className="mb-2 text-wrap afacad-subheading1 text-[#434343] whitespace-break-spaces break-words">
          {title}
        </h4>

        {/* Tags */}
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

        {/* Status */}
        {status && (
          <span
            className={`w-fit text-xs px-2 py-0.5 border border-[#757575] bg-[#EAEAEA] rounded-full ${
              StatusStyles[status] || ""
            }`}
          >
            {DocumentStatus[status as keyof typeof DocumentStatus]}
          </span>
        )}
      </div>

      {/* Delete Modal */}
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
