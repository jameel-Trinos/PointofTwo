import DeleteModal from "@/components/common/DeleteModal";
import DocumentFilterPanel from "@/components/common/DocumentFilterPanel";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import Searchbar from "@/components/common/Searchbar";
import SortDropdown from "@/components/common/SortDropdown";
import ProjectCard from "@/components/projects/ProjectCard";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DocumentStatus,
  DocumentStatusReverse,
  StatusStyles,
} from "@/data/common";
import { deleteDocumentbyID } from "@/lib/services/document.service";
import { getProjectDocuments } from "@/lib/services/project.service";
import { getUser } from "@/lib/services/user.service";
import { cn } from "@/lib/utils";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

type Props = {
  projectID: string;
  role: "owner" | "reviewer";
};

export default function ProjectDetails({ projectID, role }: Props) {
  const navigate = useNavigate();
  const params = useSearchParams();
  const type = params[0].get("type");

  const [isListView, setIsListView] = useState<boolean>(false);
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [sortOption, setSortOption] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [filters, setFilters] = useState({
    documentType: "",
    createdOn: "",
    asOfDate: "",
    contentUpdateFrequency: [] as string[],
    assignedTo: [] as string[],
    audience: [] as string[],
    productMention: [] as string[],
    documentStatus: [] as string[],
  });

  const { data: UserData } = useQuery({
    queryKey: ["user", "me"],
    queryFn: getUser,
  });

  const handleApplyFilters = (filterValues: typeof filters) => {
    setFilters(filterValues);
    setIsFilterOpen(false);
  };

  const handleSort = (option: string) => {
    setSortOption(option);
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      "projects",
      projectID,
      "documents",
      search,
      sortOption,
      filters.documentType,
      filters.audience,
      filters.productMention,
      filters.asOfDate,
      filters.contentUpdateFrequency,
      filters.assignedTo,
      filters.documentStatus,
      filters.createdOn,
    ],
    queryFn: () =>
      getProjectDocuments({
        projectID: projectID,
        status: "",
        search: search,
        sort_by: sortOption,
        document_type: filters.documentType,
        target_audience: filters.audience,
        product_mention: filters.productMention,
        as_of_date: filters.asOfDate,
        content_update_freq: filters.contentUpdateFrequency,
        assigned_to: filters.assignedTo,
        documentStatus: filters.documentStatus?.map(
          (stat) =>
            DocumentStatusReverse[stat as keyof typeof DocumentStatusReverse]
        ),
        first_use_date: filters.createdOn,
      }),
  });

  const { mutate: DeleteDocument } = useMutation({
    mutationKey: ["documents", "delete"],
    mutationFn: deleteDocumentbyID,
    onSuccess: () => {
      toast.success("Document deleted successfully", {
        description: `The selected document has been removed.`,
        style: { borderBottom: "4px solid #DC2626" },
      });
      refetch();
    },
    onError: (error) => {
      toast.error("Failed to delete document", {
        description: "Something went wrong. Please try again." + error,
      });
    },
  });

  const handleConfirmDelete = () => {
    if (!selectedDoc) return;
    setIsDeleting(true);
    DeleteDocument(
      { documentID: selectedDoc.id },
      {
        onSettled: () => {
          setIsDeleting(false);
          setDeleteModalOpen(false);
          setSelectedDoc(null);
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
                <th className="px-4 py-4">Document Name</th>
                <th className="px-4 py-4">Type</th>
                <th className="px-4 py-4">No of files</th>
                <th className="px-4 py-4">Created on</th>
                <th className="px-4 py-4">Target audience</th>
                <th className="px-4 py-4">Content Update Frequency</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4"></th>
              </tr>
            </thead>
            <tbody>
              {[...Array(5)].map((_, i) => (
                <tr key={`loading-row-${i}`}>
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-8" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-32" />
                  </td>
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
                  <td className="px-4 py-3">
                    <Skeleton className="h-6 w-16 rounded-full" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-5 w-5" />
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
    <div className="h-full bg-white p-4 sm:p-10 flex flex-col relative lg:border-gray-200 lg:shadow">
      {/* Header */}
      <div className="flex flex-col gap-3 mb-6">
        <div className="flex items-center gap-3">
          <ArrowLeft
            onClick={() => navigate("/projects")}
            className="cursor-pointer"
          />
          <h1 className="text-lg sm:text-xl font-medium text-[#373A45]">
            {data?.name || "Project Documents"}
          </h1>
        </div>

        <div className="w-full flex flex-col pt-4 sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="w-full sm:w-auto">
            <Searchbar
              searchText={search}
              setSearchText={setSearch}
              containerClassName="w-full sm:w-60 md:w-72 h-8"
              placeholder="Search"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              onClick={() => setIsListView((prev) => !prev)}
              className="h-8 border border-gray-300 rounded-xl flex items-center justify-center gap-1 px-1"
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
              className="h-8 border rounded-xl px-3 text-sm flex items-center gap-2"
              onClick={() => setIsFilterOpen(true)}
            >
              <img src="/filteroption.svg" alt="Filter" className="w-4 h-4" />
              Filters
            </button>

            <SortDropdown onSelect={handleSort} />

            {role == "owner" && (
              <button
                className="h-8 px-4 text-white text-sm rounded-xl shadow-md hidden lg:block"
                style={{
                  background:
                    "linear-gradient(104.37deg, #06B1ED -69.65%, #04C282 128.11%)",
                }}
                onClick={() =>
                  navigate("/projects/create", { state: { projectID } })
                }
              >
                Add New +
              </button>
            )}
          </div>
        </div>
      </div>

      {isLoading && <LoadingState />}

      {isError && (
        <ErrorState error={(error as Error).message} refetch={refetch} />
      )}

      {!isLoading &&
        !isError &&
        (!data ||
          data.documents?.filter((item) => {
            if (type == "your")
              return item?.assigned_reviewers?.includes(UserData?._id || "");
            if (type == "unclaimed") return item?.isReleased;
            return item;
          }).length === 0) && (
          <EmptyState
            text="No documents found"
            subText="This project doesn't have any documents yet."
          />
        )}

      {!isLoading &&
        !isError &&
        data &&
        data.documents?.filter((item) => {
          if (type == "your")
            return item?.assigned_reviewers?.includes(UserData?._id || "");
          if (type == "unclaimed") return item?.isReleased;
          return item;
        }).length > 0 && (
          <>
            {isListView ? (
              <div className="overflow-auto max-w-full">
                <table className="min-w-full text-sm">
                  <thead className="bg-blue-50 text-left text-blue-400">
                    <tr>
                      <th className="px-4 py-4">S no</th>
                      <th className="px-4 py-4">Document Name</th>
                      <th className="px-4 py-4">Type</th>
                      <th className="px-4 py-4">No of files</th>
                      <th className="px-4 py-4">Created on</th>
                      <th className="px-4 py-4">Target audience</th>
                      <th className="px-4 py-4">Content Update Frequency</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-4 py-4"></th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-700">
                    {data.documents
                      ?.filter((item) => {
                        if (type == "your")
                          return item?.assigned_reviewers?.includes(
                            UserData?._id || ""
                          );
                        if (type == "unclaimed") return item?.isReleased;
                        return item;
                      })
                      ?.map((item, idx) => (
                        <tr
                          key={item._id || `item-${idx}`}
                          onClick={() =>
                            navigate(
                              `/projects/${projectID}/document/${item._id}`
                            )
                          }
                        >
                          <td className="px-4 py-3">{idx + 1}</td>
                          <td className="px-4 py-3">{item.document_name}</td>
                          <td className="px-4 py-3">{item.document_type}</td>
                          <td className="px-4 py-3">
                            {item.no_of_versions || 0}
                          </td>
                          <td className="px-4 py-3">
                            {new Date(item.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">{item.target_audience}</td>
                          <td className="px-4 py-3">
                            {item.content_update_freq}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                "text-xs border bg-[#EAEAEA] px-4 py-0.5 rounded-full text-gray-600 border-[#757575]",
                                StatusStyles[
                                  item.status as keyof typeof StatusStyles
                                ]
                              )}
                            >
                              {
                                DocumentStatus[
                                  item.status as keyof typeof DocumentStatus
                                ]
                              }
                            </span>
                          </td>
                          <td className="px-2 py-3">
                            {role === "owner" &&
                              item.status !== "in_compliance_review" &&
                              item.status !== "approved" && (
                                <button
                                  className="text-gray-500 hover:text-red-600"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedDoc({
                                      id: item._id,
                                      name: item.document_name,
                                    });
                                    setDeleteModalOpen(true);
                                  }}
                                >
                                  <img
                                    src="/Delete.svg"
                                    alt="Delete"
                                    className="w-8 h-8 opacity-70 hover:opacity-100"
                                  />
                                </button>
                              )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:pr-24 sm:grid-cols-2 overflow-y-auto md:grid-cols-3 lg:grid-cols-5 gap-y-6 gap-x-4">
                {data.documents
                  ?.filter((item) => {
                    if (type === "your")
                      return item?.assigned_reviewers?.includes(
                        UserData?._id || ""
                      );
                    if (type == "unclaimed") return item?.isReleased;
                    return item;
                  })
                  ?.map((project, index) => (
                    <ProjectCard
                      key={project._id || `project-${index}`}
                      title={project.document_name || ""}
                      tags={[
                        DocumentStatus[
                          project.status as keyof typeof DocumentStatus
                        ],
                      ]}
                      onClick={() => {
                        navigate(
                          `/projects/${projectID}/document/${project._id}`
                        );
                      }}
                      no_of_files={project.no_of_versions}
                      showViewBtn={type === "unclaimed"} // ✅ conditional here
                      {...(role === "owner" &&
                        project.status !== "in_compliance_review" &&
                        project.status !== "approved" && {
                          onDelete: () => {
                            DeleteDocument({ documentID: project._id });
                          },
                        })}
                    />
                  ))}
              </div>
            )}
          </>
        )}

      <DocumentFilterPanel
        open={isFilterOpen}
        setOpen={setIsFilterOpen}
        onApply={handleApplyFilters}
        initialValues={filters}
      />

      {selectedDoc && (
        <DeleteModal
          open={deleteModalOpen}
          onClose={() => {
            setDeleteModalOpen(false);
            setSelectedDoc(null);
          }}
          isDeleting={isDeleting}
          onDelete={handleConfirmDelete}
          title={selectedDoc.name}
        />
      )}
      {/* Floating Add New button for tablet view only */}
      {role === "owner" && (
        <button
          className="fixed bottom-28 right-6 z-50 h-9 px-4 text-white text-sm rounded-lg shadow-md lg:hidden"
          style={{
            background:
              "linear-gradient(104.37deg, #06B1ED -69.65%, #04C282 128.11%)",
          }}
          onClick={() => navigate("/projects/create", { state: { projectID } })}
        >
          Add New +
        </button>
      )}
    </div>
  );
}
