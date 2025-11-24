import DeleteModal from "@/components/common/DeleteModal";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import ProjectFilterPanel from "@/components/common/ProjectFilterPanel";
import Searchbar from "@/components/common/Searchbar";
import SortDropdown from "@/components/common/SortDropdown";
import { Skeleton } from "@/components/ui/skeleton";
import {
  deleteProjectbyID,
  getAllProject,
} from "@/lib/services/project.service";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import ProjectCard from "../../components/projects/ProjectCard";

export default function ContentOwnerProjects() {
  const navigate = useNavigate();

  const [isListView, setIsListView] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [sortOption, setSortOption] = useState("");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    documentType: "",
    createdOn: "",
    audience: [] as string[],
    productMention: [] as string[],
  });

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      "projects",
      "all",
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
        assigned_to_me: null,
        unassigned: null,
        search,
        sort_by: sortOption,
        document_type: filters.documentType,
        created_on: filters.createdOn,
        target_audience: filters.audience,
        product_mention: filters.productMention,
        isReleased: null,
      }),
  });

  const { mutate: DeleteProject } = useMutation({
    mutationKey: ["projects", "delete"],
    mutationFn: deleteProjectbyID,
    onSuccess: () => {
      toast.success("Project deleted successfully", {
        style: { borderBottom: "4px solid #22c55e" },
      });
      refetch();
    },
    onError: (error) => {
      toast.error("Error deleting project: " + error.message, {
        style: { borderBottom: "4px solid #ef4444" },
      });
    },
  });

  const handleApplyFilters = (filterValues: typeof filters) => {
    setFilters(filterValues);
    setIsFilterOpen(false);
  };

  const handleSort = (option: string) => {
    setSortOption(option);
  };

  const handleConfirmDelete = () => {
    if (!selectedProject) return;
    setIsDeleting(true);
    DeleteProject(
      { projectID: selectedProject.id },
      {
        onSettled: () => {
          setIsDeleting(false);
          setDeleteModalOpen(false);
          setSelectedProject(null);
        },
      }
    );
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
    <div className="h-full p-4 sm:p-10 flex flex-col bg-white relative lg:border-gray-200 lg:shadow">
      <h1 className="text-xl sm:text-2xl font-semibold lg:border-b border-[#E6E6E8] pb-4 mb-6">
        My Projects
      </h1>

      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3 mb-6">
        <Searchbar
          searchText={search}
          setSearchText={setSearch}
          containerClassName="w-full sm:w-72 h-8"
          placeholder="Search"
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsListView((prev) => !prev)}
            className="h-8 border border-gray-300 rounded-xl flex items-center gap-1 px-1"
          >
            <div
              className={`p-1 rounded-lg ${!isListView ? "bg-gray-200" : ""}`}
            >
              <img src="/filter.svg" alt="Card view" className="w-4 h-4" />
            </div>
            <div
              className={`p-1 rounded-lg ${isListView ? "bg-gray-200" : ""}`}
            >
              <img src="/filter2.svg" alt="List view" className="w-4 h-4" />
            </div>
          </button>

          <button
            className="h-8 border rounded-xl text-sm flex items-center gap-2 px-3"
            onClick={() => setIsFilterOpen(true)}
          >
            <img src="/filteroption.svg" alt="Filter" className="w-4 h-4" />
            Filters
          </button>

          <SortDropdown onSelect={handleSort} />

          <button
            className="h-8 px-4 text-white text-sm rounded-lg shadow-md hidden lg:block"
            style={{
              background:
                "linear-gradient(104.37deg, #06B1ED -69.65%, #04C282 128.11%)",
            }}
            onClick={() => navigate("/projects/create")}
          >
            New project +
          </button>
        </div>
      </div>

      {/* Floating Button for Mobile */}
      <button
        className="fixed bottom-28 right-6 z-50 h-9 px-4 text-white text-sm rounded-lg shadow-md lg:hidden"
        style={{
          background:
            "linear-gradient(104.37deg, #06B1ED -69.65%, #04C282 128.11%)",
        }}
        onClick={() => navigate("/projects/create")}
      >
        New project +
      </button>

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
                    <th className="px-4 py-4"></th>
                  </tr>
                </thead>
                <tbody className="text-gray-700">
                  {data.map((item, idx) => (
                    <tr
                      key={idx}
                      onClick={() => navigate(`/projects/${item._id}`)}
                    >
                      <td className="px-4 py-3">{idx + 1}</td>
                      <td className="px-4 py-3">{item?.name}</td>
                      <td className="px-4 py-3">{item?.no_of_documents}</td>
                      <td className="px-4 py-3">
                        {new Date(item?.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          className="text-gray-500 hover:text-red-600"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedProject({
                              id: item._id,
                              name: item.name,
                            });
                            setDeleteModalOpen(true);
                          }}
                        >
                          <img
                            src="/Delete.svg"
                            alt="Delete"
                            className="w-6 h-6 opacity-70 hover:opacity-100"
                          />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 lg:mr-24">
              {data.map((project, index) => (
                <ProjectCard
                  key={index}
                  title={project.name || ""}
                  tags={[
                    `${project.no_of_documents} ${
                      project.no_of_documents > 1 ? "Documents" : "Document"
                    }`,
                  ]}
                  onClick={() => navigate(`/projects/${project._id}`)}
                  onDelete={() => {
                    DeleteProject({ projectID: project._id });
                  }}
                  // {...(project.status !== "in_compliance_review" &&
                  //   project.status !== "approved" && {
                  //     onDelete: () => {
                  //       DeleteProject({ projectID: project._id });
                  //     },
                  //   })}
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

      {selectedProject && (
        <DeleteModal
          open={deleteModalOpen}
          onClose={() => {
            setDeleteModalOpen(false);
            setSelectedProject(null);
          }}
          isDeleting={isDeleting}
          onDelete={handleConfirmDelete}
          title={selectedProject.name}
        />
      )}
    </div>
  );
}
