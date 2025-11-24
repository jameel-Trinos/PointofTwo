"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DOCUMENT_TYPE_DATA } from "@/data/document";
import React from "react";

interface DocumentTypeDropdownProps {
  value: string;
  onChange: (value: string) => void;
}

const DocumentTypeDropdown: React.FC<DocumentTypeDropdownProps> = ({
  value,
  onChange,
}) => {
  return (
    <Select onValueChange={onChange} value={value}>
      <SelectTrigger className="w-full  border border-[#0F7654]">
        <SelectValue placeholder="Select document type" />
      </SelectTrigger>
      <SelectContent>
        {DOCUMENT_TYPE_DATA.map((documentType) => (
          <SelectItem key={documentType} value={documentType}>
            {documentType}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default DocumentTypeDropdown;
