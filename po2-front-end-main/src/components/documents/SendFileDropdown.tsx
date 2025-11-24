"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import {
  DOCUMENT_REVIEWER_OPTIONS,
  DOCUMENT_REVIEWER_OPTIONS_MAP,
} from "@/data/document";
import { getUser } from "@/lib/services/user.service";
import { useQuery } from "@tanstack/react-query";
import React from "react";

interface SendFileDropdownProps {
  onChange: (value: string) => void;
  className?: string;
}

const SendFileDropdown: React.FC<SendFileDropdownProps> = ({
  onChange,
  className = "",
}) => {
  const { data: UserData } = useQuery({
    queryKey: ["user", "me"],
    queryFn: getUser,
  });
  return (
    <Select onValueChange={onChange}>
      <SelectTrigger
        cheveron_visible={false}
        className={`p-0 sm:w-full ${className}`}
      >
        <div
          className="w-full h-12 flex items-center justify-center text-white rounded-md border-2 text-[14px] font-[500]"
          style={{
            background:
              "linear-gradient(104.37deg, #06B1ED -69.65%, #04C282 128.11%)",
          }}
        >
          Send file to
        </div>
      </SelectTrigger>
      <SelectContent>
        {DOCUMENT_REVIEWER_OPTIONS.filter(
          (reviewer) =>
            !UserData?.roles.includes(
              DOCUMENT_REVIEWER_OPTIONS_MAP[
                reviewer as keyof typeof DOCUMENT_REVIEWER_OPTIONS_MAP
              ]
            )
        ).map((reviewer) => (
          <SelectItem key={reviewer} value={reviewer}>
            {reviewer}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default SendFileDropdown;
