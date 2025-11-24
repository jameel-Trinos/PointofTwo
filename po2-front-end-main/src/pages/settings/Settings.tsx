import HelpAndSupport from "@/components/settings/HelpAndSupport";
import LegalAndCompliance from "@/components/settings/LegalAndCompliance";
import PersonalDetails from "@/components/settings/PersonalDetails";
import Security from "@/components/settings/Security";
import SettingSidebar from "@/components/settings/SettingSidebar";
import { useState } from "react";

export default function SettingsPage() {
  const [searchText, setSearchText] = useState<string>("");
  const [selectedTab, setSelectedTab] = useState<string>("Personal details");

  return (
    <div
      className="h-full w-full bg-no-repeat bg-cover text-xl font-bold lg:rounded-l-[32px] lg:py-8 lg:px-6"
      style={{ backgroundImage: "url('/Frame 2095585764.svg')" }}
    >
      <div className="flex flex-row lg:gap-x-4 w-full h-full">
        <SettingSidebar
          searchText={searchText}
          setSearchText={setSearchText}
          selectedTab={selectedTab}
          setSelectedTab={setSelectedTab}
        />
        <div className="flex flex-col w-[60%] lg:w-[67%] bg-white border-[1px] border-[#1CD79840] h-[100%] lg:rounded-lg p-4 lg:p-7">
          {selectedTab === "Personal details" && <PersonalDetails />}
          {selectedTab === "Security" && <Security />}
          {selectedTab === "Help & support" && <HelpAndSupport />}
          {selectedTab === "Legal & compliance" && <LegalAndCompliance />}
        </div>
      </div>
    </div>
  );
}
