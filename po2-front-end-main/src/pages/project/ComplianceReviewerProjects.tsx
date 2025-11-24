import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import ProjectFilterPanel from "@/components/common/ProjectFilterPanel";
import Searchbar from "@/components/common/Searchbar";
import SortDropdown from "@/components/common/SortDropdown";
import ProjectCard from "@/components/projects/ProjectCard";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllProject } from "@/lib/services/project.service";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ComplianceReviewerProjects() {
  const navigate = useNavigate();
  const [search, setSearch] = useState<string>("");
  const [isListView, setIsListView] = useState<boolean>(false);
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [sortOption, setSortOption] = useState<string>("");
  const [viewMode, setViewMode] = useState<"your" | "unclaimed">("your");
  const [filters, setFilters] = useState({
    documentType: "",
    createdOn: "",
    audience: [] as string[],
    productMention: [] as string[],
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      "projects",
      "all",
      viewMode,
      search,
      sortOption,
      filters.documentType,
      filters.createdOn,
      filters.audience,
      filters.productMention,
    ],
    queryFn: () =>
      getAllProject({
        status: "",
        assigned_to_me: viewMode === "your",
        unassigned: viewMode === "unclaimed",
        search: search,
        sort_by: sortOption,
        document_type: filters.documentType,
        created_on: filters.createdOn,
        target_audience: filters.audience,
        product_mention: filters.productMention,
        isReleased: viewMode === "your" ? null : true,
      }),
  });

  const handleApplyFilters = (filterValues: typeof filters) => {
    setFilters(filterValues);
    setIsFilterOpen(false);
  };

  const handleSort = (option: string) => {
    setSortOption(option);
  };

  const LoadingState = () => (
    <>
      {isListView ? (
        <div className="overflow-auto max-w-full">
          <table className="min-w-full text-sm">
            <thead className="bg-blue-50 text-left text-blue-400">
              <tr>
                <th className="px-4 py-4">S no</th>
                <th className="px-4 py-4">Project title</th>
                <th className="px-4 py-4">No of documents</th>
                <th className="px-4 py-4">Created on</th>
                <th className="px-4 py-4"></th>
              </tr>
            </thead>
            <tbody>
              {[...Array(5)].map((_, i) => (
                <tr key={`loading-row-${i}`}>
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-16" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-8" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-20" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-20" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:pr-24 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-y-6 gap-x-4">
          {[...Array(7)].map((_, i) => (
            <Skeleton
              key={`loading-card-${i}`}
              className="w-full h-40 rounded-xl"
            />
          ))}
        </div>
      )}
    </>
  );

  return (
    <div className="h-full overflow-hidden bg-white p-6 md:p-10 flex flex-col lg:rounded-bl-4xl lg:rounded-tl-4xl relative">
      <div className="flex justify-between xl:justify-start xl:flex-col mb-6">
        <h1 className="text-2xl font-semibold lg:border-b lg:border-[#E6E6E8] pb-6 mb-4">
          All projects
        </h1>
        <div className="flex gap-2 pb-4 lg:hidden">
          {["your", "unclaimed"].map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode as "your" | "unclaimed")}
              className={`h-8 px-4 rounded-xl text-sm border ${
                viewMode === mode
                  ? "bg-[#373A45] text-white"
                  : "bg-white text-gray-700 border-gray-300"
              }`}
            >
              {mode === "your" ? "Your Projects" : "Unclaimed Projects"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-6 lg:mb-10">
        {/* Left: Mode buttons */}
        <div className="flex gap-2 sm:hidden lg:flex lg:items-center">
          {["your", "unclaimed"].map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode as "your" | "unclaimed")}
              className={`h-8 w-44 px-4 rounded-xl text-sm border ${
                viewMode === mode
                  ? "bg-[#373A45] text-white"
                  : "bg-white text-gray-700 border-gray-300"
              }`}
            >
              {mode === "your" ? "Your projects" : "Unclaimed projects"}
            </button>
          ))}
        </div>

        {/* Right: Search, View Toggle, Filter, Sort */}
        <div className="flex items-center gap-4 flex-wrap lg:flex-nowrap justify-between w-full lg:justify-end">
          <Searchbar
            searchText={search}
            setSearchText={setSearch}
            containerClassName="w-64 h-8"
            placeholder="Search"
          />
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsListView((v) => !v)}
              className="h-8 border border-gray-300 rounded-xl flex items-center justify-center gap-1"
            >
              <div
                className={`p-1 rounded-full ${
                  !isListView ? "bg-gray-200" : ""
                }`}
              >
                <img src="/filter.svg" alt="Card" className="w-4 h-4" />
              </div>
              <div
                className={`p-1 rounded-full ${
                  isListView ? "bg-gray-200" : ""
                }`}
              >
                <img src="/filter2.svg" alt="List" className="w-4 h-4" />
              </div>
            </button>
            <button
              className="w-28 h-8 border rounded-xl text-sm flex items-center justify-center gap-2"
              onClick={() => setIsFilterOpen(true)}
            >
              <img src="/filteroption.svg" alt="Filter" className="w-4 h-4" />
              Filters
            </button>
            <SortDropdown onSelect={handleSort} />
          </div>
        </div>
      </div>

      {isLoading && <LoadingState />}

      {isError && (
        <ErrorState error={(error as Error).message} refetch={refetch} />
      )}

      {!isLoading && !isError && (!data || data.length === 0) && (
        <EmptyState
          text="No projects found"
          subText="Create a new project to get started."
        />
      )}

      {!isLoading && !isError && data && data.length > 0 && (
        <>
          {isListView ? (
            <div className="overflow-x-auto py-4">
              <table className="min-w-full text-sm">
                <thead className="bg-blue-50 text-left text-base text-blue-400">
                  <tr>
                    <th className="px-4 py-4">S no</th>
                    <th className="px-4 py-4">Project title</th>
                    <th className="px-4 py-4">No of documents</th>
                    <th className="px-4 py-4">Created on</th>
                  </tr>
                </thead>
                <tbody className="text-gray-700">
                  {data &&
                    data.map((item, idx) => (
                      <tr
                        key={idx}
                        onClick={() =>
                          navigate(`/projects/${item._id}?type=${viewMode}`)
                        }
                      >
                        <td className="px-4 py-3">{idx + 1}</td>
                        <td className="px-4 py-3">{item?.name}</td>
                        <td className="px-4 py-3">{item?.no_of_documents}</td>
                        <td className="px-4 py-3">
                          {new Date(item?.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 overflow-x-auto lg:grid-cols-5 gap-5 lg:mr-24">
              {data.map((project, index) => (
                <ProjectCard
                  key={index}
                  title={project.name || ""}
                  tags={[]}
                  onClick={() =>
                    navigate(`/projects/${project._id}?type=${viewMode}`)
                  }
                />
              ))}
            </div>
          )}
        </>
      )}

      <ProjectFilterPanel
        open={isFilterOpen}
        setOpen={setIsFilterOpen}
        onApply={handleApplyFilters}
        initialValues={filters}
      />
    </div>
  );
}
