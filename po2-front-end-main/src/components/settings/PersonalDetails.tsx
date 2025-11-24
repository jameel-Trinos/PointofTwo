import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getUser } from "@/lib/services/user.service";
import { getInitials, getColorFromName } from "./utils";

const PersonalDetails = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["user", "me"],
    queryFn: getUser,
  });

  const avatarColor = React.useMemo(
    () => getColorFromName(data?.name ?? ""),
    [data?.name]
  );

  return (
    <div className="flex flex-col w-full">
      <span className="text-[#373A45] afacad-subheading1 font-[500] text-[18px] mt-4 sm:mt-14 lg:mt-1">
        Personal details
      </span>
      <div className="w-full h-[1px] bg-[#E5E6EA] mt-3 mb-4 md:mt-3 md:mb-4 lg:my-6" />
      
      {isLoading && <div>Loading... </div>}
      {isError && <div>Error fetching Data... </div>}
      
      {!isLoading && !isError && (
        <div className="flex flex-col gap-y-4">
          {/* Mobile: Profile Section */}
          <div className="block md:hidden">
            <div className="flex items-center gap-x-3 mb-4">
              <div
                className="w-[50px] h-[50px] shrink-0 rounded-full flex items-center justify-center text-white font-semibold"
                style={{
                  backgroundColor: avatarColor,
                  fontSize: 20,
                }}
              >
                {getInitials(data?.name ?? "")}
              </div>
              <div className="flex flex-col">
                <span className="text-[#373A45] font-[500] dm-subheading-bold text-[16px]">
                  {data?.name}
                </span>
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px]">
                  Content owner
                </span>
              </div>
            </div>
          </div>

          {/* Tablet/Desktop: Profile Icon + Role Row */}
          <div className="hidden md:flex flex-row items-start w-full">
            <div className="flex flex-col gap-y-2 w-[25%]">
              <span className="text-[#8C8E94] lg:block sm:hidden dm-paragraph">
                Profile icon
              </span>
              <div className="flex items-center gap-x-2">
                <div
                  className="w-[50px] h-[50px] shrink-0 rounded-full flex items-center justify-center text-white font-semibold"
                  style={{
                    backgroundColor: avatarColor,
                    fontSize: 20,
                  }}
                >
                  {getInitials(data?.name ?? "")}
                </div>
                <span className="text-[#373A45] lg:hidden font-[500] dm-subheading-bold text-[16px]">
                  {data?.name}
                </span>
              </div>
            </div>

            {/* Role */}
            <div className="flex lg:flex flex-col  sm:hidden gap-y-4 w-[75%]">
              <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px]">
                Role
              </span>
              <span className="text-[#373A45] sm:hidden lg:block dm-subheading2 font-[500] text-[16px]">
                Content owner
              </span>
            </div>
          </div>

          {/* Mobile: User Details in Card Style */}
          <div className="block md:hidden">
            <div className="flex flex-col gap-y-4">
              <div className=" flex-col hidden gap-y-1">
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px]">
                  Full name
                </span>
                <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                  {data?.name}
                </span>
              </div>
              
              <div className="flex flex-col gap-y-1">
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px]">
                  Email ID
                </span>
                <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px] break-all">
                  {data?.email}
                </span>
              </div>
              
              <div className="flex flex-col gap-y-1">
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px]">
                  Contact number
                </span>
                <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                  {data?.phone}
                </span>
              </div>
              
              <div className="flex flex-col gap-y-1">
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px]">
                  Gender
                </span>
                <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                  {data?.gender}
                </span>
              </div>
              
              <div className="flex flex-col gap-y-1">
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px]">
                  Date of birth
                </span>
                <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                  {data?.dob ? new Date(data.dob).toDateString() : ""}
                </span>
              </div>
            </div>
          </div>

          {/* Tablet: Info Rows */}
          <div className="hidden md:flex lg:hidden flex-row items-start mt-7 w-full">
            <div className="flex flex-col sm:hidden gap-y-0 w-[200px]">
              <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px]">
                Full name
              </span>
              <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                {data?.name}
              </span>
            </div>
            <div className="w-[80%] flex flex-col gap-y-4">
              <div className="flex flex-row">
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px] w-[160px] shrink-0">
                  Role
                </span>
                <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                  Content owner
                </span>
              </div>
              <div className="flex flex-row">
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px] w-[160px] shrink-0">
                  Email ID
                </span>
                <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                  {data?.email}
                </span>
              </div>
              <div className="flex flex-row">
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px] w-[160px] shrink-0">
                  Contact number
                </span>
                <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                  {data?.phone}
                </span>
              </div>
              <div className="flex flex-row">
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px] w-[160px] shrink-0">
                  Gender
                </span>
                <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                  {data?.gender}
                </span>
              </div>
              <div className="flex flex-row">
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px] w-[160px] shrink-0">
                  Date of birth
                </span>
                <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                  {data?.dob ? new Date(data.dob).toDateString() : ""}
                </span>
              </div>
            </div>
          </div>

          {/* Desktop: Grid Layout */}
          <div className="hidden lg:flex sm:hidden flex-row items-start mt-7 w-full">
            <div className="flex flex-col sm:hidden gap-y-0 w-[200px]">
              <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px]">
                Full name
              </span>
              <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                {data?.name}
              </span>
            </div>
            <div className="w-[80%] flex flex-col gap-y-4">
              <div className="flex flex-row">
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px] w-[160px] shrink-0">
                  Email ID
                </span>
                <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                  {data?.email}
                </span>
              </div>
              <div className="flex flex-row">
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px] w-[160px] shrink-0">
                  Contact number
                </span>
                <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                  {data?.phone}
                </span>
              </div>
              <div className="flex flex-row">
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px] w-[160px] shrink-0">
                  Gender
                </span>
                <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                  {data?.gender}
                </span>
              </div>
              <div className="flex flex-row">
                <span className="text-[#8C8E94] dm-paragraph font-[500] text-[14px] w-[160px] shrink-0">
                  Date of birth
                </span>
                <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
                  {data?.dob ? new Date(data.dob).toDateString() : ""}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonalDetails;