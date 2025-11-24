import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type React from "react";
import type { Dispatch, SetStateAction } from "react";

type Props = {
  children: React.ReactNode;
  title?: React.ReactNode;
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  width?: string;
  height?: string;
  seperatorVisible?: boolean;
};

const Modal = ({
  children,
  title,
  isOpen,
  setIsOpen,
  width,
  height,
  seperatorVisible = false,
}: Props) => {
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent
        className={cn(
          "flex flex-col",
          width ? width : "w-3/5", 
          height ? height : ""
        )}
      >
        <DialogHeader className="flex-shrink-0">
          {title && (
            <>
              <DialogTitle className="text-lg font-semibold">
                {title}
              </DialogTitle>
              {seperatorVisible && (
                <div className="w-full h-[1px] bg-[#E5E6EA] mt-2" />
              )}
            </>
          )}
        </DialogHeader>
        <div className="w-full flex-1 flex flex-col">{children}</div>
      </DialogContent>
    </Dialog>
  );
};

export default Modal;