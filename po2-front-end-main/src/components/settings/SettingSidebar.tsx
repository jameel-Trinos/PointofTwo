import { cn } from "@/lib/utils";
import type { Dispatch, SetStateAction } from "react";
import Searchbar from "../common/Searchbar";

type Props = {
  searchText: string;
  setSearchText: Dispatch<SetStateAction<string>>;
  selectedTab: string;
  setSelectedTab: Dispatch<SetStateAction<string>>;
};

const SETTINGS_TABS = [
  "Personal details",
  "Security",
  "Help & support",
  "Legal & compliance",
];

const SettingSidebar = ({
  searchText,
  setSearchText,
  selectedTab,
  setSelectedTab,
}: Props) => {
  return (
    <div className="w-full sm:w-[40%] lg:w-[33%] bg-white border border-[#1CD79840] h-full rounded-none sm:rounded-lg p-4 sm:p-6 flex flex-col">
      <span className="text-[#373A45] afacad-heading2 text-lg sm:text-xl mb-4 sm:mb-6">
        Settings
      </span>
      <div className="w-full h-[1px] bg-[#E5E6EA]" />
      <div className="flex flex-col gap-y-4 sm:gap-y-5 mt-4 sm:mt-6">
        <Searchbar searchText={searchText} setSearchText={setSearchText} />
        <div className="flex flex-col text-[#8C8E94] dm-subheading2 gap-y-2 sm:gap-y-3">
          {SETTINGS_TABS.map((tab) => (
            <div
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={cn(
                "flex items-center justify-between cursor-pointer px-3 py-1.5 rounded-[8px] transition-all duration-200",
                selectedTab === tab
                  ? "bg-[#E7F9FF] text-[#10B1E8] translate-x-1 sm:translate-x-2"
                  : "text-[#8C8E94]"
              )}
            >
              <span
                className={cn(
                  "transition-all duration-200",
                  selectedTab === tab
                    ? "text-[15px] sm:text-[16px] font-semibold"
                    : "text-[13px] sm:text-[14px] font-medium"
                )}
              >
                {tab}
              </span>
              {selectedTab === tab && (
                <div className="bg-[#10B1E8] h-[20px] sm:h-[22px] w-[3px] sm:w-[4px] rounded-xl" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SettingSidebar;
