import Chip from "@/components/common/Chip";
import ReleaseModal from "@/components/common/ReleaseModal";
import Searchbar from "@/components/common/Searchbar";
import SortDropdown from "@/components/common/SortDropdown";
import DocumentComparisionModal from "@/components/documents/DocumentComparisionModal";
import DocumentVersionCard from "@/components/documents/DocumentVersionCard";
import AuditHistorySidebar from "@/components/projects/AuditHistorySidebar";
import { Spinner } from "@/components/ui/spinner";
import { DocumentStatus, StatusStyles } from "@/data/common";
import {
  getAllVersionsByDocumentId,
  makeDocumentMineByDocumentId,
  relaseDocumentByDocumentId,
} from "@/lib/services/document.service";
import { getUser } from "@/lib/services/user.service";
import { cn, DateESTFormatter } from "@/lib/utils";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

type Props = {
  projectID: string;
  documentID: string;
  role: "owner" | "reviewer";
};

export default function DocumentVersionDetails({
  projectID,
  documentID,
  role,
}: Props) {
  const navigate = useNavigate();

  const [search, setSearch] = useState<string>("");
  const [sortOption, setSortOption] = useState<string>("");
  const [showAuditDrawer, setShowAuditDrawer] = useState<boolean>(false);
  const [releaseID, setReleaseID] = useState<string>("");
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const { data: User } = useQuery({
    queryKey: ["user", "me"],
    queryFn: getUser,
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "projects",
      projectID,
      "document",
      documentID,
      "versions",
      search,
      sortOption,
    ],
    queryFn: () =>
      getAllVersionsByDocumentId({
        document_id: documentID,
        search: search,
        sort_by: sortOption,
      }),
  });

  const { mutate: ReleaseProject, isPending } = useMutation({
    mutationKey: [
      "projects",
      projectID,
      "document",
      documentID,
      "versions",
      "release",
    ],
    mutationFn: relaseDocumentByDocumentId,
    onSuccess: () => {
      toast.success("Project released Successfully", {
        style: {
          borderBottom: "4px solid #22c55e",
        },
      });
      navigate("/projects");
    },
    onError: (error) => {
      toast.error("Error releasing project : " + error.message, {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
    },
  });

  const { mutate: MakeProjectMine, isPending: isMakingProjectMine } =
    useMutation({
      mutationKey: [
        "projects",
        projectID,
        "document",
        documentID,
        "versions",
        "make-it-mine",
      ],
      mutationFn: makeDocumentMineByDocumentId,
      onSuccess: () => {
        toast.success("Project Claimed Successfully", {
          style: {
            borderBottom: "4px solid #22c55e",
          },
        });
        navigate("/projects");
      },
      onError: (error) => {
        toast.error("Error claiming project : " + error.message, {
          style: {
            borderBottom: "4px solid #ef4444",
          },
        });
      },
    });

  if (isLoading) {
    return <div className="p-5">Loading...</div>;
  }

  if (isError || !data) {
    return <div className="p-5">Error loading!!</div>;
  }

  return (
    <div className="flex flex-col w-full h-full overflow-x-hidden relative lg:bg-gray-100 sm:bg-white">
      {showAuditDrawer && (
        <div
          className="fixed inset-0 bg-black/40 z-40"
          onClick={() => setShowAuditDrawer(false)}
        />
      )}
      <div className="lg:bg-white sm:m-5 lg:m-0 lg:mb-4 sm:bg-gray-100 p-3 sm:rounded-lg sm:p-4 lg:p-5 xl:p-6 flex flex-col lg:rounded-3xl lg:mr-4">
        <div className="flex flex-col sm:flex-row justify-between w-full gap-4">
          <div className="flex items-start gap-3">
            <ArrowLeft
              onClick={() => navigate(-1)}
              className="cursor-pointer"
            />
            <div className="flex flex-col gap-y-2">
              <h1 className="afacad-subheading1 text-[#373A45]">
                {data?.document_name}
              </h1>
              <span className="text-[#313131] sm:hidden lg:flex text-[11px] sm:text-[12px] font-[400]">
                Created on:{" "}
                {data?.created_at
                  ? new Date(data.created_at).toDateString()
                  : ""}
              </span>
            </div>
          </div>
          <div className="flex gap-3 items-start sm:items-center">
            <Chip
              text={
                DocumentStatus[data?.status as keyof typeof DocumentStatus] ||
                ""
              }
              classname={cn(
                "bg-[#F1BFBF] px-2 py-1",
                StatusStyles[data?.status as keyof typeof StatusStyles]
              )}
              textClassname="text-[#741A1A] text-[11px] sm:text-[12px]"
            />
            {role === "reviewer" &&
              (User &&
              data?.assigned_reviewers &&
              data?.assigned_reviewers?.includes(User._id) ? (
                <button
                  className="border border-black rounded-xl font-semibold px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm leading-none"
                  onClick={() => {
                    setReleaseID(documentID);
                  }}
                >
                  Release document
                </button>
              ) : (
                <button
                  onClick={() => {
                    MakeProjectMine({
                      documentID: documentID,
                    });
                  }}
                  className="text-[#F6F8FB] font-[500] text-[14px] dm-button cursor-pointer bg-[#373A45] rounded-[8px] px-3 py-2 sm:py-1.5 w-full sm:w-auto text-center whitespace-nowrap shrink-0"
                  disabled={isMakingProjectMine}
                >
                  {isMakingProjectMine ? (
                    <Spinner size="sm" className="bg-white" />
                  ) : (
                    "Make it Mine"
                  )}
                </button>
              ))}
          </div>
        </div>

        {/* Grid Info */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 sm:mx-9 gap-y-4 mt-8 text-[11px] sm:text-[12px] font-[600] text-[#313131]">
          <div className="flex flex-col gap-1">
            <span className="text-[#757575] dm-caption-bold">
              Anticipated first use
            </span>
            <div className="flex items-center gap-2">
              <img src="/calen.svg" alt="Calendar" className="w-4 h-4" />
              <span className="dm-caption-regular text-[#313131]">
                {data?.first_use_date
                  ? new Date(data.first_use_date).toDateString()
                  : ""}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[#757575] dm-caption-bold">
              “As of” date of content
            </span>
            <div className="flex items-center gap-2">
              <img src="/calen.svg" alt="Calendar" className="w-4 h-4" />
              <span className="dm-caption-regular text-[#313131]">
                {data?.as_of_date
                  ? new Date(data.as_of_date).toDateString()
                  : ""}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[#757575] dm-caption-bold">
              Target audience
            </span>
            <div className="flex items-center gap-2">
              <img src="/icon (19).svg" alt="User" className="w-4 h-4" />
              <span className="dm-caption-regular text-[#313131]">
                {data?.target_audience}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[#757575] dm-caption-bold">
              Content update frequency
            </span>
            <div className="flex items-center gap-2">
              <img src="/icon (20).svg" alt="Refresh" className="w-4 h-4" />
              <span className="dm-caption-regular text-[#313131]">
                {data?.content_update_freq}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[#757575] dm-caption-bold">
              Product mention
            </span>
            <div className="flex items-center gap-2">
              <img src="/icon (22).svg" alt="Document" className="w-4 h-4" />
              <span className="dm-caption-regular text-[#313131]">
                {data?.product_mention?.length &&
                data.product_mention.length > 0
                  ? data.product_mention.join(", ")
                  : "NA"}
              </span>
            </div>
          </div>
          <div className="flex flex-col lg:hidden gap-1">
            <span className="text-[#757575] dm-caption-bold">Created on:</span>
            <div className="flex items-center gap-2">
              <img src="/calen.svg" alt="Document" className="w-4 h-4" />
              <span className="dm-caption-regular text-[#313131]">
                {" "}
                {data?.created_at
                  ? new Date(data.created_at).toDateString()
                  : ""}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 flex-col xl:flex-row gap-4 lg:pr-2 sm:pr-0 w-full overflow-x-hidden">
        <div className="bg-white p-3 sm:p-6 lg:p-6 flex flex-col flex-1 min-h-0 overflow-y-auto lg:rounded-3xl w-full relative">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6 sm:mb-8 lg:mb-10 w-full">
            <h1 className="text-[16px] sm:text-[18px] font-[500] text-[#373A45] w-full">
              Document History
            </h1>

            <div className="flex flex-col sm:flex-row sm:justify-between lg:justify-end items-start sm:items-center w-full gap-2">
              <div className="w-full sm:w-auto">
                <Searchbar
                  searchText={search}
                  setSearchText={setSearch}
                  containerClassName="w-full sm:w-64 md:w-72 h-8"
                  placeholder="Search"
                />
              </div>

              <div className="flex items-center gap-2">
                <SortDropdown
                  onSelect={(option: string) => {
                    setSortOption(option);
                  }}
                />
                {role == "owner" && (
                  <button
                    className="px-8 py-1.5 h-8 text-white dm-caption1 rounded-lg whitespace-nowrap"
                    style={{
                      background:
                        "linear-gradient(104.37deg, #06B1ED -69.65%, #04C282 128.11%)",
                    }}
                    onClick={() =>
                      navigate("/projects/create", {
                        state: {
                          projectID: projectID,
                          documentID: documentID,
                          first_use_date: data?.first_use_date,
                          as_of_date: data?.as_of_date,
                          target_audience: data?.target_audience,
                          content_update_freq: data?.content_update_freq,
                          product_mention: data?.product_mention,
                          document_type: data?.document_type,
                        },
                      })
                    }
                  >
                    Add New +
                  </button>
                )}

                <button
                  aria-label="Show Audit History"
                  title="Show Audit History"
                  onClick={() => setShowAuditDrawer(true)}
                  className="xl:hidden border rounded-lg flex items-center p-2 justify-center dm-caption1 bg-[#373A45] text-white"
                >
                  View audit history
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 overflow-y-auto lg:grid-cols-3 gap-4">
            {data?.versions &&
              data?.versions.map((project, index) => (
                <DocumentVersionCard
                  key={index}
                  title={project.filename}
                  projectID={project.project_id}
                  documentID={project.document_id}
                  versionID={project._id}
                  role={role}
                  status={project.status as keyof typeof StatusStyles}
                  date={
                    project.uploaded_at
                      ? DateESTFormatter(project.uploaded_at)
                      : null
                  }
                  is_latest={project.is_latest ? true : false}
                />
              ))}
          </div>

          <div className="absolute bottom-4 sm:bottom-6 lg:bottom-10 right-4 sm:right-6 lg:right-10 flex items-center gap-3">
            {data && data?.versions.length > 1 && (
              <button
                className="px-3 py-1.5 h-8 bg-white text-[#373A45] text-sm font-medium rounded-xl shadow-lg hover:shadow-xl transition-shadow whitespace-nowrap flex items-center gap-2 border" // still keep 'border' class for spacing
                style={{
                  border: "1px solid",
                  borderImageSource:
                    "linear-gradient(104.37deg, #06B1ED -69.65%, #04C282 128.11%)",
                  borderImageSlice: 1,
                }}
                onClick={() => {
                  setModalOpen(true);
                }}
              >
                Compare documents
                <img
                  src="/icon (22).svg"
                  alt="Document"
                  className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0"
                />
              </button>
            )}
          </div>
        </div>

        <div className="hidden xl:block w-full xl:w-[24%] mr-2">
          <AuditHistorySidebar projectID={projectID} documentID={documentID} />
        </div>
      </div>

      <ReleaseModal
        isSubmitting={isPending}
        open={!!releaseID}
        onClose={() => setReleaseID("")}
        onSubmit={() => {
          ReleaseProject({
            documentID: documentID,
          });
        }}
      />

      <DocumentComparisionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        currentStep={4}
        initialProjectId={projectID}
        initialDocumentId={documentID}
      />

      {showAuditDrawer && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl shadow-lg h-[75vh] p-4 m-5 overflow-y-auto xl:hidden">
          <div className="flex justify-between items-center p-4 mb-4">
            <h2 className="text-lg font-semibold">Audit History</h2>
            <button onClick={() => setShowAuditDrawer(false)}>✕</button>
          </div>
          <hr className="w-full border-t border-gray-200 my-2" />
          <AuditHistorySidebar projectID={projectID} documentID={documentID} />
        </div>
      )}
    </div>
  );
}
