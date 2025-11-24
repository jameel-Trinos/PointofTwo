import Chip from "@/components/common/Chip";
import Searchbar from "@/components/common/Searchbar";
import SortDropdown from "@/components/common/SortDropdown";
import DocumentVersionCard from "@/components/documents/DocumentVersionCard";
import { DocumentStatus, StatusStyles } from "@/data/common";
import { getAllVersionsByDocumentId } from "@/lib/services/document.service";
import { cn, DateESTFormatter } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function DocumentVersionDetailsUnderAICompliance() {
  const { projectID, documentID } = useParams();
  const navigate = useNavigate();

  const [search, setSearch] = useState<string>("");
  const [sortOption, setSortOption] = useState<string>("");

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
        document_id: documentID!,
        search: search,
        sort_by: sortOption,
      }),
  });

  if (isLoading) {
    return <div className="p-5">Loading...</div>;
  }

  if (isError || !data) {
    return <div className="p-5">Error loading!!</div>;
  }

  return (
    <div className="flex flex-col w-full h-full overflow-x-hidden relative lg:bg-gray-100 sm:bg-white">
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
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 gap-4">
            {data?.versions &&
              data?.versions
                ?.filter((project) => project?.is_latest)
                ?.map((project, index) => (
                  <DocumentVersionCard
                    key={index}
                    title={project.filename}
                    projectID={project.project_id}
                    documentID={project.document_id}
                    versionID={project._id}
                    role={"reviewer"}
                    status={project.status as keyof typeof StatusStyles}
                    date={
                      project.uploaded_at
                        ? DateESTFormatter(project.uploaded_at)
                        : null
                    }
                    is_latest={true}
                    go_to_compliance={true}
                  />
                ))}
          </div>
        </div>
      </div>
    </div>
  );
}
