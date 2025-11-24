import { cn } from "@/lib/utils";
import { Mic, SearchIcon } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

type Props = {
  searchText: string;
  setSearchText: Dispatch<SetStateAction<string>>;
  inputClassName?: string;
  containerClassName?: string;
  iconClassName?: string;
  placeholder?: string;
  micVisible?: boolean;
};

const Searchbar = ({
  searchText,
  setSearchText,
  inputClassName,
  containerClassName,
  iconClassName,
  placeholder = "Search...",
  micVisible = true,
}: Props) => {
  return (
    <div
      className={cn(
        "flex flex-row items-center justify-between bg-white border border-[#E5E6EA] rounded-lg p-2",
        containerClassName
      )}
    >
      <div className="w-full flex items-center gap-x-2">
        <SearchIcon className={cn("text-[#A0A3B1]", iconClassName)} size={16} />
        <input
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "w-full h-full bg-transparent outline-none text-[#373A45] placeholder:text-[#A0A3B1] text-[16px] font-[500]",
            inputClassName
          )}
        />
      </div>
      {micVisible && (
        <Mic className={cn("text-[#A0A3B1]", iconClassName)} size={16} />
      )}
    </div>
  );
};

export default Searchbar;
