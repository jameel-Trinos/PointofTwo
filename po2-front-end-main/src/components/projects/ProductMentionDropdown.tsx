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
import { DOCUMENT_PRODUCT_MENTION_DATA } from "@/data/document";
import { ChevronsUpDown } from "lucide-react";
import React, { useCallback, useState } from "react";
import { Checkbox } from "../ui/checkbox";

interface ProductMentionDropdownProps {
  value: string[];
  onChange: (value: string[]) => void;
}

const ProductMentionDropdown: React.FC<ProductMentionDropdownProps> = ({
  value,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const selectedProductMentions = value;

  const handleInputChange = useCallback((value: string) => {
    setInputValue(value);
  }, []);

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
            ? selectedProductMentions?.join(", ")
            : "Select product mentions"}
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
              {DOCUMENT_PRODUCT_MENTION_DATA?.filter((product) =>
                product?.toLowerCase()?.includes(inputValue?.toLowerCase())
              )?.map((product) => (
                <CommandItem
                  key={product}
                  value={product}
                  onSelect={() => {
                    const newValue = selectedProductMentions.includes(product)
                      ? selectedProductMentions.filter((v) => v !== product)
                      : [...selectedProductMentions, product];
                    onChange(newValue);
                    setInputValue("");
                  }}
                >
                  <Checkbox
                    checked={selectedProductMentions?.includes(product)}
                    className="mr-2 h-4 w-4"
                  />
                  {product}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default ProductMentionDropdown;
