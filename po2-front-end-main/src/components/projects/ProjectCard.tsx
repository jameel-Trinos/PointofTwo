import React, { useState } from "react";
import { toast } from "sonner";
import DeleteModal from "../common/DeleteModal";
import { cn } from "@/lib/utils";
import { DocumentVersionStatusReverse, StatusStyles } from "@/data/common";

interface ProjectCardProps {
  title: string;
  tags: readonly string[];
  onClick?: () => void;
  onDelete?: () => void;
  no_of_files?: number;
  showViewBtn?: boolean;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  title,
  tags,
  onClick,
  onDelete,
  no_of_files,
  showViewBtn = false,
}) => {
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
      toast.success("Project deleted", {
        description: `"${title}" has been removed successfully.`,
        style: { borderBottom: "4px solid #ef4444" },
      });
    } catch (error) {
      console.error("Delete failed:", error);
      toast.error("Failed to delete project", {
        description: "Please try again.",
      });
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
        className="w-full h-44 bg-[#FAFAFA] rounded-md p-4 flex flex-col justify-between shadow-sm hover:shadow-md transition"
      >
        {/* Header */}
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-semibold text-base line-clamp-2 flex-grow pr-2">
            {title}
          </h3>

          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteClick();
              }}
              className="flex-shrink-0 opacity-70 hover:opacity-100"
            >
              <img src="/Delete.svg" alt="delete" className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Tags & Files */}
        <div className="mt-3 flex flex-wrap gap-2 items-center">
          {tags.map((t, i) => (
            <span
              key={i}
              className={cn(
                "text-[10px] border bg-[#EAEAEA] px-1.5 py-0.5 rounded-full text-gray-600 border-[#757575]",
                StatusStyles[
                  DocumentVersionStatusReverse[
                    t as keyof typeof DocumentVersionStatusReverse
                  ] as keyof typeof StatusStyles
                ]
              )}
            >
              {t}
            </span>
          ))}
          {no_of_files !== undefined && (
            <span className="text-[12px] text-[#585A64] font-[500]">
              {no_of_files} Files
            </span>
          )}
        </div>

        {/* View Details Button */}
        {showViewBtn && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClick?.(); // trigger same navigation as card
            }}
            className="mt-4 w-full text-xs font-medium rounded-md text-white h-8"
            style={{
              background: "#373A45",
              border: "1px solid #EDEEF1",
            }}
          >
            View details
          </button>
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
};

export default ProjectCard;
