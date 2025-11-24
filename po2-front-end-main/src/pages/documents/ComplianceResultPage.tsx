import RejectSuggestionModal from "@/components/common/RejectSuggestionModal";
import TellMeWhyModal from "@/components/common/TellMeWhyModal"; // Add this import
import { downloadPdfFromGcp } from "@/lib/helper/pdf";
import {
  acceptDocumentComplianceCheckByDocumentId,
  downloadDocumentReport,
  getDocumentComplianceResultByDocumentId,
  tellMeWhy,
} from "@/lib/services/document.service";
import { Viewer, Worker } from "@react-pdf-viewer/core";
import { thumbnailPlugin } from "@react-pdf-viewer/thumbnail";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowDownToLine, CircleCheck, CircleX } from "lucide-react";
import { useState } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import ForwardFileModal from "../../components/common/ForwardFileModal";
import SendFileDropdown from "../../components/documents/SendFileDropdown";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { getUser } from "@/lib/services/user.service";

const ComplianceResultPage = () => {
  const { projectID, documentID, versionID } = useParams();
  const navigate = useNavigate();

  const [openSuggestions, setOpenSuggestions] = useState<number>(0);
  const [selectedRecipient, setSelectedRecipient] = useState<string>("");
  const [rejectSuggestion, SetRejectSuggestion] = useState<string>("");
  const [tellMeWhySectionID, SetTellMeWhySectionID] = useState<string>("");
  const [tellMeWhyText, SetTellMeWhyText] = useState<string>("");

  // Add state for modal
  const [showTellMeWhyModal, setShowTellMeWhyModal] = useState<boolean>(false);
  const [modalData, setModalData] = useState<{
    title: string;
    subHeading?: string;
  }>({ title: "" });

  const thumbnailPluginInstance = thumbnailPlugin();
  const { Thumbnails } = thumbnailPluginInstance;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [
      "projects",
      projectID,
      "document",
      documentID,
      "versions",
      versionID,
      "compliance-result",
    ],
    queryFn: () =>
      getDocumentComplianceResultByDocumentId({
        version_id: versionID!,
      }),
    enabled: !!projectID && !!documentID && !!versionID,
  });

  const { data: User } = useQuery({
    queryKey: ["user", "me"],
    queryFn: getUser,
  });

  const { mutate } = useMutation({
    mutationKey: [],
    mutationFn: (data: any) =>
      acceptDocumentComplianceCheckByDocumentId({
        version_id: versionID!,
        isAccepted: true,
        isRejected: false,
        suggestion_id: data.suggestion_id,
        rejectionReason: null,
      }),
    onSuccess: () => {
      refetch();
      setOpenSuggestions(-1);
      toast.success("Suggestion Accepted Successfully!", {
        style: {
          borderBottom: "4px solid #22c55e",
        },
      });
    },
  });

  const { mutate: TellMeWhyMutation, isPending: isFetchingTellMeWhy } =
    useMutation({
      mutationKey: [],
      mutationFn: (section_id: string) =>
        tellMeWhy({
          versionID: versionID!,
          sectionID: section_id,
        }),
      onSuccess: (data) => {
        SetTellMeWhyText(data.summary);
        setShowTellMeWhyModal(true); // Show modal when data is received
      },
    });

  const { mutate: DownloadReport } = useMutation({
    mutationKey: [
      "projects",
      projectID,
      "document",
      documentID,
      "versions",
      versionID,
      "download-report",
    ],
    mutationFn: downloadDocumentReport,
    onSuccess: (data) => {
      window.open(data.report_url, "_blank");
    },
  });

  const handleSaveDraft = () => {
    navigate(-1);
  };

  const handleDownload = async () => {
    if (!data) {
      return;
    }
    await DownloadReport({ versionID: versionID! });
    await downloadPdfFromGcp(data.version.gcp_path);
  };

  // Helper function to handle "Tell me why" button click
  const handleTellMeWhy = (
    section: any,
    title: string,
    subHeading?: string
  ) => {
    SetTellMeWhySectionID(section.id);
    setModalData({ title, subHeading });
    setShowTellMeWhyModal(true);
    TellMeWhyMutation(section.id);
  };

  if (isLoading) {
    return <div className="p-5">Loading...</div>;
  }

  if (isError || !data) {
    return <div className="p-5">Error loading!!</div>;
  }

  const renderSuggestions = () => (
    <>
      <div className="flex items-center gap-4 text-sm mb-3 w-full">
        <div className="w-1/2 flex items-center gap-2 justify-center bg-gray-100 px-3 py-1.5 rounded-sm border border-gray-100 font-medium dm-caption1">
          <div className="w-6 h-6 flex items-center justify-center rounded-full bg-[#B6ECFF] text-[#0D8AB5] text-xs">
            {data?.no_of_recommendations || 0}
          </div>
          All suggestions
        </div>
        <div className="w-1/2 flex items-center gap-2 bg-gray-100 justify-center px-3 py-2 rounded-sm font-medium dm-caption1">
          <div className="w-6 h-6 flex items-center justify-center rounded-full bg-[#C1DCC3] text-[#1F4E21] text-xs">
            {data?.no_of_accepted_recommendations || 0}
          </div>
          Accepted
        </div>
      </div>

      <div className="flex flex-col h-[80%] overflow-y-auto">
        {data?.sections?.map((section, index) => {
          const isOpen = openSuggestions === index;
          const isAccepted = section.isAccepted;
          const isRejected = section.isRejected;

          return (
            <div
              key={section.id}
              className={cn(
                "rounded-xl",
                isAccepted && "border-l-[6px] border-[#28652B] bg-[#F7FCF9]",
                isRejected && "border-l-[6px] border-[#DC5959] bg-[#FFF8F8]"
              )}
            >
              <div className="p-4">
                {(isAccepted || isRejected) && (
                  <div
                    className={cn(
                      "px-3 py-1 mb-3 text-sm font-medium rounded-xl w-fit",
                      isAccepted && "text-[#28652B] bg-[#E6F4EB]",
                      isRejected && "text-[#DC5959] bg-[#FDE8E8]"
                    )}
                  >
                    {isAccepted
                      ? "Marked for compliance"
                      : "This content is appropriate and compliant in this context."}
                  </div>
                )}

                <div
                  className="flex flex-col lg:flex-row justify-between items-start mb-1 cursor-pointer gap-2"
                  onClick={() => setOpenSuggestions(isOpen ? -1 : index)}
                >
                  <div className="bg-[#DFF7F0] lg:hidden mb-4 text-[#00835A] text-xs font-medium px-3 py-1 rounded-xl">
                    Page {section.page_number}
                  </div>
                  <div className="font-semibold text-sm">
                    {section.category}
                  </div>
                  <div className="bg-[#DFF7F0] sm:hidden lg:flex text-[#00835A] text-xs font-medium px-3 py-1 rounded-xl">
                    Page {section.page_number}
                  </div>
                </div>
                <div className="text-[11px] text-gray-400 mb-2">
                  {section.rule_citation}
                </div>

                {isOpen && (
                  <>
                    <p className="text-sm text-gray-700 mb-2">
                      ➔ {section.observations}
                    </p>

                    <button
                      className="flex mb-4 sm:hidden lg:flex text-[#5A5A5A] items-center justify-between gap-2 px-3 py-1 rounded-xl text-sm font-light border-[1px] border-solid border-gradient"
                      onClick={() =>
                        handleTellMeWhy(
                          section,
                          section.category,
                          section.rule_citation
                        )
                      }
                    >
                      {isFetchingTellMeWhy &&
                      tellMeWhySectionID === section.id ? (
                        <Spinner size="sm" className="bg-black" />
                      ) : (
                        <>
                          Tell me why
                          <img
                            src="/icon (27).svg"
                            alt="icon"
                            className="w-4 h-4"
                          />
                        </>
                      )}
                    </button>

                    <div className="text-[#009379] text-sm rounded pt-3 mb-3">
                      <div className="text-sm font-semibold text-[#373A45] mb-1">
                        Recommendations
                      </div>
                      ➔ {section.recommendations}
                    </div>

                    <div className="flex flex-row items-center justify-between mt-4">
                      <div />
                      <div className="flex items-center gap-x-3">
                        {isRejected ? (
                          <div className="flex items-center gap-x-2 text-[#DC5959] text-[14px]">
                            <CircleX size={14} />
                            Rejected
                          </div>
                        ) : (
                          <button
                            className="px-4 py-1.5 border border-gray-300 rounded-xl text-sm text-gray-700"
                            onClick={() => SetRejectSuggestion(section.id)}
                          >
                            Reject
                          </button>
                        )}
                        {isAccepted ? (
                          <div className="flex items-center gap-x-2 text-[#28652B] text-[14px]">
                            <CircleCheck size={14} />
                            Accepted
                          </div>
                        ) : (
                          <button
                            className="px-4 py-1.5 bg-[#373A45] text-white rounded-xl text-sm"
                            onClick={() =>
                              mutate({ suggestion_id: section.id })
                            }
                          >
                            Accept
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
              <hr className="border-l border-gray-300 mb-4 items-center" />
            </div>
          );
        })}

        {/* TYPOGRAPHIC ERRORS */}
        {data?.typo_analysis?.map((section, index) => {
          const idx = data.sections.length + index;
          const isOpen = openSuggestions === idx;
          const isAccepted = section.isAccepted;
          const isRejected = section.isRejected;

          return (
            <div
              key={section.id}
              className={cn(
                "rounded-xl",
                isAccepted && "border-l-[6px] border-[#28652B] bg-[#F7FCF9]",
                isRejected && "border-l-[6px] border-[#DC5959] bg-[#FFF8F8]"
              )}
            >
              <div className="p-4">
                {(isAccepted || isRejected) && (
                  <div
                    className={cn(
                      "px-3 py-1 mb-3 text-sm font-medium rounded-xl w-fit",
                      isAccepted && "text-[#28652B] bg-[#E6F4EB]",
                      isRejected && "text-[#DC5959] bg-[#FDE8E8]"
                    )}
                  >
                    {isAccepted
                      ? "Marked for compliance"
                      : "This content is appropriate and compliant in this context."}
                  </div>
                )}

                <div
                  className="flex flex-col lg:flex-row justify-between items-start mb-1 cursor-pointer gap-2"
                  onClick={() => setOpenSuggestions(isOpen ? -1 : idx)}
                >
                  <div className="bg-[#DFF7F0] lg:hidden mb-4 text-[#00835A] text-xs font-medium px-3 py-1 rounded-xl">
                    Page {section.page}
                  </div>
                  <div className="font-semibold text-sm">
                    Typographic Errors
                  </div>
                  <div className="bg-[#DFF7F0] sm:hidden lg:flex text-[#00835A] text-xs font-medium px-3 py-1 rounded-xl">
                    Page {section.page}
                  </div>
                </div>

                {isOpen && (
                  <>
                    <p className="text-sm text-gray-700 mb-2">
                      ➔ {section.context}
                    </p>
                    <div className="text-[#009379] text-sm rounded pt-3 mb-3">
                      <div className="text-sm font-semibold text-[#373A45] mb-1">
                        Recommendations
                      </div>
                      ➔ {section.recommendation}
                    </div>

                    <button
                      className="flex mb-4 text-[#5A5A5A] lg:hidden w-full items-center justify-center gap-2 px-3 py-1 rounded-xl text-sm font-light border-[1px] border-solid border-gradient"
                      onClick={() =>
                        handleTellMeWhy(section, "Typographic Errors")
                      }
                    >
                      {isFetchingTellMeWhy &&
                      tellMeWhySectionID === section.id ? (
                        <Spinner size="sm" className="bg-black" />
                      ) : (
                        <>
                          Tell me why
                          <img
                            src="/icon (27).svg"
                            alt="icon"
                            className="w-4 h-4"
                          />
                        </>
                      )}
                    </button>

                    <div className="flex flex-row items-center justify-between mt-4">
                      <div />
                      <div className="flex items-center gap-x-3">
                        {isRejected ? (
                          <div className="flex items-center gap-x-2 text-[#DC5959] text-[14px]">
                            <CircleX size={14} />
                            Rejected
                          </div>
                        ) : (
                          <button
                            className="px-4 py-1.5 border border-gray-300 rounded-xl text-sm text-gray-700"
                            onClick={() => SetRejectSuggestion(section.id)}
                          >
                            Reject
                          </button>
                        )}
                        {isAccepted ? (
                          <div className="flex items-center gap-x-2 text-[#28652B] text-[14px]">
                            <CircleCheck size={14} />
                            Accepted
                          </div>
                        ) : (
                          <button
                            className="px-4 py-1.5 bg-[#373A45] text-white rounded-xl text-sm"
                            onClick={() =>
                              mutate({ suggestion_id: section.id })
                            }
                          >
                            Accept
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
              <hr className="border-l border-gray-300 mb-4 items-center" />
            </div>
          );
        })}

        {/* DISCLOSURE ANALYSIS */}
        {data?.disclosure_analysis?.map((section, index) => {
          const idx = data.sections.length + data.typo_analysis.length + index;
          const isOpen = openSuggestions === idx;
          const isAccepted = section.isAccepted;
          const isRejected = section.isRejected;

          return (
            <div
              key={section.id}
              className={cn(
                "rounded-xl",
                isAccepted && "border-l-[6px] border-[#28652B] bg-[#F7FCF9]",
                isRejected && "border-l-[6px] border-[#DC5959] bg-[#FFF8F8]"
              )}
            >
              <div className="p-4">
                {(isAccepted || isRejected) && (
                  <div
                    className={cn(
                      "px-3 py-1 mb-3 text-sm font-medium rounded-xl w-fit",
                      isAccepted && "text-[#28652B] bg-[#E6F4EB]",
                      isRejected && "text-[#DC5959] bg-[#FDE8E8]"
                    )}
                  >
                    {isAccepted
                      ? "Marked for compliance"
                      : "This content is appropriate and compliant in this context."}
                  </div>
                )}

                <div
                  className="flex flex-col lg:flex-row justify-between items-start mb-1 cursor-pointer gap-2"
                  onClick={() => setOpenSuggestions(isOpen ? -1 : idx)}
                >
                  <div className="bg-[#DFF7F0] lg:hidden mb-4 text-[#00835A] text-xs font-medium px-3 py-1 rounded-xl">
                    Page {section.pages}
                  </div>
                  <div className="font-semibold text-sm">
                    Partial/Incomplete Disclosure
                  </div>
                  <div className="bg-[#DFF7F0] sm:hidden lg:flex text-[#00835A] text-xs font-medium px-3 py-1 rounded-xl">
                    Page {section.pages}
                  </div>
                </div>

                {isOpen && (
                  <>
                    <p className="text-sm text-gray-700 mb-2">
                      ➔ {section.matched_text}
                    </p>
                    <div className="text-[#009379] text-sm rounded pt-3 mb-3">
                      <div className="text-sm font-semibold text-[#373A45] mb-1">
                        Recommendations
                      </div>
                      ➔ {section.expected_disclosure}
                    </div>

                    <div className="flex flex-row items-center justify-between mt-4">
                      <div />
                      <div className="flex items-center gap-x-3">
                        {isRejected ? (
                          <div className="flex items-center gap-x-2 text-[#DC5959] text-[14px]">
                            <CircleX size={14} />
                            Rejected
                          </div>
                        ) : (
                          <button
                            className="px-4 py-1.5 border border-gray-300 rounded-xl text-sm text-gray-700"
                            onClick={() => SetRejectSuggestion(section.id)}
                          >
                            Reject
                          </button>
                        )}
                        {isAccepted ? (
                          <div className="flex items-center gap-x-2 text-[#28652B] text-[14px]">
                            <CircleCheck size={14} />
                            Accepted
                          </div>
                        ) : (
                          <button
                            className="px-4 py-1.5 bg-[#373A45] text-white rounded-xl text-sm"
                            onClick={() =>
                              mutate({ suggestion_id: section.id })
                            }
                          >
                            Accept
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
              <hr className="border-l border-gray-300 mb-4 items-center" />
            </div>
          );
        })}
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Left Section */}
      <div className="w-full lg:w-3/5 lg:mt-6 lg:rounded-r-3xl mb-6 bg-white flex flex-col overflow-hidden lg:mr-6">
        <div className="flex-1 p-6 overflow-y-auto pb-24">
          <div className="mb-4 space-y-3">
            <div className="flex justify-between items-center">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center text-xl font-semibold"
              >
                <div className="w-8 h-8 flex items-center justify-center border border-[#EBEBEB] rounded mr-3">
                  <FaArrowLeft className="text-gray-700" />
                </div>
                {data?.version?.filename || "Project"}
              </button>
              {data?.version?.is_latest &&
                User?._id === data?.version?.owner_id && (
                  <button
                    className="px-4 ml-64 py-1 border rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 flex items-center"
                    onClick={() => {
                      navigate(
                        `/projects/${projectID}/document/${documentID}/version/${versionID}/review/cr`
                      );
                    }}
                  >
                    Add/View comments
                    <img
                      src="/icon (23).svg"
                      alt="Comment"
                      className="w-4 h-4 ml-2"
                    />
                  </button>
                )}
            </div>

            <div className="block lg:hidden bg-white rounded-xl px-4 py-2">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-[#009379]">
                  PO2 compliance pre-checks
                </h2>
                <button
                  className="flex items-center gap-2 border border-gray-300 px-3 py-1 bg-[#373A45] rounded-xl text-sm text-white"
                  onClick={handleDownload}
                >
                  Download document
                  <ArrowDownToLine size={16} />
                </button>
              </div>
            </div>

            <hr className="border-t border-gray-200 w-full" />
          </div>

          <div className="flex flex-1 overflow-hidden relative h-[calc(100vh-180px)] lg:flex-row flex-col md:flex-row sm:bg-gray-100">
            {/* PDF & Thumbnails */}
            <div className="w-full md:w-3/5 lg:w-full flex flex-col relative">
              <div className="w-full h-full flex overflow-hidden bg-white border-r border-gray-200">
                <div className="w-[25%] sm:hidden lg:block bg-gray-50 border-r border-gray-200 flex-shrink-0">
                  <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
                    <div className="p-2 h-full bg-gray-100">
                      <Thumbnails />
                    </div>
                  </Worker>
                </div>

                <div className="flex-1 overflow-hidden">
                  {data?.version?.gcp_path ? (
                    <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
                      <Viewer
                        fileUrl={data?.version?.gcp_path || ""}
                        plugins={[thumbnailPluginInstance]}
                      />
                    </Worker>
                  ) : (
                    <p>Preview not supported for this file type.</p>
                  )}
                </div>
              </div>

              {/* Tablet-only send dropdown */}
              <div className="block md:hidden absolute bottom-4 right-4 z-10">
                <SendFileDropdown
                  key={selectedRecipient}
                  onChange={(val) => {
                    setSelectedRecipient("");
                    setTimeout(() => setSelectedRecipient(val), 0);
                  }}
                  className="w-1/2 h-12"
                />
              </div>
            </div>

            {/* Suggestions on tablet */}
            <div className="w-full lg:hidden md:w-2/5 mt-4 md:mt-0 p-2 sm:ml-4 overflow-y-auto bg-white border-l border-gray-200">
              {renderSuggestions()}
            </div>
          </div>
        </div>
      </div>

      {/* Right Section for large screens */}
      <div className="hidden lg:block w-2/5 mt-6 rounded-l-3xl mb-6 p-6 bg-white overflow-y-auto relative">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-xl font-semibold text-[#009379]">
            PO2 compliance pre-checks
          </h2>
          <button
            className="flex items-center gap-2 border border-gray-300 px-3 py-2 bg-[#373A45] rounded-xl text-sm text-white"
            onClick={handleDownload}
          >
            Download document
            <ArrowDownToLine size={18} />
          </button>
        </div>
        <hr className="border-l border-gray-300 mb-3 items-center" />
        {renderSuggestions()}
        <div className="mt-6  flex justify-end items-center w-full gap-4 absolute bottom-0 left-0 p-4 z-[10] bg-white">
          <button
            className="w-3/4 h-12 border rounded-md bg-white text-[14px] font-[500] text-[#313131]"
            onClick={handleSaveDraft}
          >
            Save as draft
          </button>
          <SendFileDropdown
            key={selectedRecipient}
            onChange={(val) => {
              setSelectedRecipient("");
              setTimeout(() => setSelectedRecipient(val), 0);
            }}
            className="w-1/2 h-12"
          />
        </div>

        <ForwardFileModal
          type={selectedRecipient}
          open={!!selectedRecipient}
          setOpen={() => {
            setSelectedRecipient("");
          }}
          document_id={documentID!}
        />

        <RejectSuggestionModal
          open={!!rejectSuggestion}
          close={() => {
            SetRejectSuggestion("");
            refetch();
          }}
          suggestion_id={rejectSuggestion}
          version_id={versionID!}
        />
      </div>

      {/* Mobile Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-[#D6F0E7] border-t border-[#9FDAC6] h-24 px-4 flex justify-between items-center gap-4 lg:hidden">
        <div className="flex w-full gap-4 items-center">
          <div className="w-1/2 pr-2">
            <button
              className="w-full h-12 border rounded-md bg-white text-[14px] font-[500] text-[#313131]"
              onClick={handleSaveDraft}
            >
              Save as draft
            </button>
          </div>
          <div className="w-1/2 pl-2">
            <SendFileDropdown
              onChange={setSelectedRecipient}
              className="w-full h-12"
            />
          </div>
        </div>
      </div>

      {/* Tell Me Why Modal */}
      <TellMeWhyModal
        isOpen={showTellMeWhyModal}
        setIsOpen={setShowTellMeWhyModal}
        title={modalData.title}
        subHeading={modalData.subHeading}
        content={tellMeWhyText}
        isLoading={isFetchingTellMeWhy && tellMeWhySectionID !== ""}
      />
    </div>
  );
};

export default ComplianceResultPage;
