import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DOCUMENT_TARGET_AUDIENCE_DATA } from "@/data/document";
import React from "react";

interface TargetAudienceDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

const TargetAudienceDropdown: React.FC<TargetAudienceDropdownProps> = ({
  value,
  onChange,
}) => {
  return (
    <Select onValueChange={onChange} value={value}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select Target Audience" />
      </SelectTrigger>
      <SelectContent>
        {DOCUMENT_TARGET_AUDIENCE_DATA.map((documentType) => (
          <SelectItem key={documentType} value={documentType}>
            {documentType}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default TargetAudienceDropdown;
