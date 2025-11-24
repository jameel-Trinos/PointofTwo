import {
  Sheet as Sheet_,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Dispatch, SetStateAction } from "react";

type Props = {
  children: React.ReactNode;
  title?: React.ReactNode;
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  width?: string;
};

const Sheet = ({ children, title, isOpen, setIsOpen, width }: Props) => {
  return (
    <Sheet_ open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent
        className={cn(width ? width : "w-full")}
        style={{ backgroundColor: "white" }}
      >
        <SheetHeader>{title && <SheetTitle>{title}</SheetTitle>}</SheetHeader>
        {children}
      </SheetContent>
    </Sheet_>
  );
};

export default Sheet;
