import { getDocumentVersionComparisionByComparisionID } from "@/lib/services/project.service";
import { useQuery } from "@tanstack/react-query";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import ManualEditDetailView from "../../components/compare/ManualEditDetailView";
import VersionCard from "../../components/compare/VersionCard";

const Comparison = () => {
  const { projectID, documentID, compareID } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "projects",
      projectID,
      "document",
      documentID,
      "compare",
      compareID,
    ],
    queryFn: () =>
      getDocumentVersionComparisionByComparisionID({
        comparison_id: compareID!,
      }),
    enabled: !!projectID && !!documentID && !!compareID,
  });

  if (isLoading) {
    return <div className="p-5">Loading...</div>;
  }

  if (isError || !data) {
    return <div className="p-5">Error loading!!</div>;
  }

  return (
    <div className="flex flex-col lg:flex-row bg-gray-100 min-h-screen gap-6">
      {/* Main content area */}
      <div className="w-full lg:w-[70%] flex flex-col p-4 sm:p-6 bg-white mt-4 sm:mt-6 rounded-2xl lg:rounded-r-3xl h-[calc(100vh-3rem)] order-1 lg:order-1">
        <button
          className="flex items-center text-lg sm:text-xl font-semibold"
          onClick={() => navigate(-1)}
        >
          <div className="w-8 h-8 flex items-center justify-center border border-[#EBEBEB] rounded mr-3">
            <FaArrowLeft className="text-gray-700 cursor-pointer" />
          </div>
          Project compare
        </button>
        <hr className="border-t border-gray-200 w-full my-3" />

        {/* Version cards container */}
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 flex-1 overflow-hidden">
          <div className="flex-1 bg-gray-100 p-4 rounded-lg flex flex-col">
            <div className="flex justify-between text-sm font-medium text-gray-700 mb-2">
              <div>Global equity fund black rock v1.3</div>
              <div className="text-[#0D8AB5]">Old version</div>
            </div>
            <hr className="border-t border-gray-200 mb-2" />
            <div className="flex-1 overflow-hidden">
              <VersionCard
                fileUrl={data?.gcs_link_version1 || ""}
                suggestion="change"
              />
            </div>
          </div>
          <div className="flex-1 bg-gray-100 p-4 rounded-lg flex flex-col">
            <div className="flex justify-between text-sm font-medium text-gray-700 mb-2">
              <div>Global equity fund black rock v1.4</div>
              <div className="text-[#0D8AB5]">Base document</div>
            </div>
            <hr className="border-t border-gray-200 mb-2" />
            <div className="flex-1 overflow-hidden">
              <VersionCard
                fileUrl={data?.gcs_link_version2 || ""}
                suggestion="change"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Comparison summary sidebar - responsive positioning */}
      <div className="w-full lg:w-[30%] p-5 sm:p-7 bg-white mt-6 mb-4 sm:mb-6 rounded-2xl lg:rounded-l-3xl lg:relative sm:bottom-0 flex flex-col order-2 sm:h-[calc(100vh-42rem)] lg:order-2 sm:absolute h-[calc(100vh-3rem)] lg:h-[calc(100vh-3rem)]">
        <div className="flex justify-between gap-4">
          <p className="text-xl font-semibold mb-4 sm:mb-5">
            Comparison summary
          </p>
          <span className="text-sm justify-center h-8 w-12 rounded-full inline-flex items-center gap-1 font-medium bg-gray-200 text-gray-700">
            <img src="/Vector (3).svg" />
            {data?.gemini_comparison_result?.differences?.length}
          </span>
        </div>
        <hr className="border-t border-gray-200 mb-4" />

        {/* Scrollable content with responsive overflow */}
        <div className="flex-1 lg:overflow-y-auto md:overflow-x-auto sm:overflow-x-auto pr-1">
          <ManualEditDetailView
            count={data?.gemini_comparison_result?.differences?.length || 0}
            edits={data?.gemini_comparison_result?.differences || []}
            onBack={() => {}}
          />
        </div>
      </div>
    </div>
  );
};

export default Comparison;
