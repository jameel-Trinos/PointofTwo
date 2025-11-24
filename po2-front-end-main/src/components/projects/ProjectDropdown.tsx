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
import { getAllProjectNames } from "@/lib/services/project.service";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import React, { useCallback, useState } from "react";

interface ProjectDropdownProps {
  value: string;
  onChange: (value: {
    value: string;
    _id: string;
    is_new_project: boolean;
  }) => void;
  disabled?: boolean;
}

const ProjectDropdown: React.FC<ProjectDropdownProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  const { data: projects } = useQuery({
    queryKey: ["projects", "names"],
    queryFn: getAllProjectNames,
  });

  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");

  // Ensure we always work with an array, even if the API shape changes
  const projectList = Array.isArray(projects) ? projects : [];

  const handleInputChange = useCallback((value: string) => {
    setInputValue(value);
  }, []);

  const selectedProjectName =
    projectList.find((p) => p._id === value)?.name || "";

  // Filter projects based on input value
  const filteredProjects = projectList.filter((project) =>
    project.name.toLowerCase().includes(inputValue.toLowerCase())
  );

  const hasResults = filteredProjects.length > 0;
  const searchTerm = inputValue.trim();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled}
        >
          {selectedProjectName || inputValue || "Enter Project Name"}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Enter Project Name"
            value={inputValue}
            onValueChange={handleInputChange}
            className="border-0 focus:border-0 ring-0 focus:ring-0 outline-none focus:outline-none"
          />
          <CommandList>
            {/* Show existing projects if there are matches */}
            {hasResults && (
              <CommandGroup heading="Existing Projects">
                {filteredProjects.map((project) => (
                  <CommandItem
                    key={project._id}
                    value={project.name}
                    onSelect={() => {
                      onChange({
                        value: project?.name || "",
                        is_new_project: false,
                        _id: project._id,
                      });
                      setOpen(false);
                      setInputValue(project.name);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === project._id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {project.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {/* Always show create option when there's a search term */}
            {searchTerm && (
              <CommandGroup heading={hasResults ? "Create New" : undefined}>
                <CommandItem
                  value={`create-${searchTerm}`}
                  onSelect={() => {
                    onChange({
                      value: searchTerm,
                      is_new_project: true,
                      _id: "",
                    });
                    setOpen(false);
                  }}
                  className="text-blue-600 font-medium cursor-pointer"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create: "{searchTerm}"
                </CommandItem>
              </CommandGroup>
            )}

            {/* Show message when no results and there is a search term */}
            {!hasResults && searchTerm && (
              <div className="px-2 py-1.5 text-sm text-muted-foreground">
                No existing projects match "{searchTerm}"
              </div>
            )}

            {/* Show "No results" message when no matches and no search term */}
            {!hasResults && !searchTerm && (
              <CommandEmpty>No projects found.</CommandEmpty>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default ProjectDropdown;
