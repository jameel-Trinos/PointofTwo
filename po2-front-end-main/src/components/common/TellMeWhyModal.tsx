import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Dispatch, SetStateAction } from "react";

type Props = {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  title: string; // e.g., "Typographic Errors", "Partial/Incomplete Disclosure"
  subHeading?: string; // section.rule_citation
  content: string; // tellMeWhyText
  isLoading?: boolean;
};

const TellMeWhyModal = ({
  isOpen,
  setIsOpen,
  title,
  subHeading,
  content,
  isLoading = false,
}: Props) => {
  return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent 
  className={cn(
    "flex flex-col w-[95vw] mx-auto", // nearly full width
    "bg-white rounded-2xl shadow-xl",
    "max-h-[90vh] overflow-hidden"
  )}

            style={{
            backdropFilter: "brightness(0.5)",
            }}
        >
        {/* Header */}
        <DialogHeader className="flex-shrink-0 p-0 pb-2">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <DialogTitle className="dm-heading1 mb-2 text-gray-900 ">
                {title}
              </DialogTitle>
              {subHeading && (
                <p className=" text-gray-500 dm-caption1">
                  {subHeading}
                </p>
              )}
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="ml-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
            </button>
          </div>
          {/* Separator */}
          <div className="w-full h-[1px] bg-gray-200 mt-4" />
        </DialogHeader>

        {/* Content */}
        <div className="flex-1 px-2 pb-6 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#009379]" />
              <span className="ml-3 text-gray-600">Loading...</span>
            </div>
          ) : (
            <div className="prose prose-sm max-w-none">
                <div className="flex items-start gap-2">
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-700 text-sm leading-relaxed dm-paragraph">
                      {content}
                    </p>
                  </div>
                </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TellMeWhyModal;