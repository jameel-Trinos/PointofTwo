"use client";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { getReviewers } from "@/lib/services/user.service";
import { useQuery } from "@tanstack/react-query";
import { ChevronsUpDown } from "lucide-react";
import React, { useCallback, useState } from "react";
import { Checkbox } from "../ui/checkbox";

interface Props {
  value: string[];
  onChange: (value: string[]) => void;
}

const AssignedToDropdown: React.FC<Props> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const selectedProductMentions = value;

  const handleInputChange = useCallback((value: string) => {
    setInputValue(value);
  }, []);

  const { data } = useQuery({
    queryKey: ["user", "reviewers"],
    queryFn: getReviewers,
  });

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {selectedProductMentions?.length > 0
            ? selectedProductMentions
                ?.map((rev) => {
                  const reviewer = data?.reviewers?.find((r) => rev === r._id);
                  return reviewer?.name || "";
                })
                ?.join(", ")
            : "Select reviewers"}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0">
        <Command>
          <CommandInput
            placeholder="Search product..."
            value={inputValue}
            onValueChange={handleInputChange}
            className="border-0 focus:border-0 ring-0 focus:ring-0 outline-none focus:outline-none"
          />
          <CommandList>
            <CommandEmpty>No product found.</CommandEmpty>
            <CommandGroup>
              {data?.reviewers
                ?.filter((product) =>
                  product?.name
                    ?.toLowerCase()
                    ?.includes(inputValue?.toLowerCase())
                )
                ?.map((product) => (
                  <CommandItem
                    key={product?._id}
                    value={
                      data?.reviewers?.find((rev) => rev._id == product._id)
                        ?.name || ""
                    }
                    onSelect={() => {
                      const newValue = selectedProductMentions.includes(
                        product?._id
                      )
                        ? selectedProductMentions.filter(
                            (v) => v !== product?._id
                          )
                        : [...selectedProductMentions, product?._id];
                      onChange(newValue);
                      setInputValue("");
                    }}
                  >
                    <Checkbox
                      checked={selectedProductMentions?.includes(product?._id)}
                      className="mr-2 h-4 w-4"
                    />
                    {product?.name}
                  </CommandItem>
                ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default AssignedToDropdown;
