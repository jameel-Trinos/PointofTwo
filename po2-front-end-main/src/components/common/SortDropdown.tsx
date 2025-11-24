import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SORT_OPTIONS } from "@/data/common";
import { ChevronDown } from "lucide-react";

interface SortDropdownProps {
  options?: string[];
  onSelect: (option: string) => void;
  defaultLabel?: string;
}

const SortDropdown: React.FC<SortDropdownProps> = ({
  options = [],
  onSelect,
  defaultLabel = "Sort by",
}) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild className="bg-white">
        <Button
          variant="outline"
          size="sm"
          color="bg-white"
          className="h-8 rounded-lg dm-caption1 px-3 flex gap-2 items-center border border-[#B4B7BF] outline-0 focus:outline-0 focus:ring-0 ring-0"
        >
          <img src="/sort.svg" alt="Sort" className="w-4 h-4" />
          {defaultLabel}
          <ChevronDown className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-36 shadow-none">
        {[...SORT_OPTIONS, ...options].map((option) => (
          <DropdownMenuItem
            key={option}
            onClick={() => onSelect(option)}
            className="cursor-pointer"
          >
            {option}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default SortDropdown;
