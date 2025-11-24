import { DocumentVersionStatus, StatusStyles } from "@/data/common";
import {
  getDocumentComparisionsStatusByDocumentId,
  getDocumentComplianceResultByDocumentId,
} from "@/lib/services/document.service";
import { cn } from "@/lib/utils";
import { Viewer, Worker } from "@react-pdf-viewer/core";
import { thumbnailPlugin } from "@react-pdf-viewer/thumbnail";
import { useQuery } from "@tanstack/react-query";
import { Timer } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

interface Props {
  title: string;
  projectID: string;
  documentID: string;
  versionID: string;
  role: "owner" | "reviewer";
  status: keyof typeof StatusStyles | null;
  date: string | null;
  pdfUrl?: string | null;
  // New props for selection mode
  mode?: "navigation" | "selection"; // Default to "navigation" for backward compatibility
  onClick?: (versionID: string, documentID: string, projectID: string) => void; // Selection callback
  isSelected?: boolean; // For visual selection state
  is_latest?: boolean;
  go_to_compliance?: boolean;
}

const DocumentVersionCard = ({
  title,
  projectID,
  documentID,
  versionID,
  role,
  status = null,
  date = null,
  pdfUrl,
  mode = "navigation", // Default to existing behavior
  onClick,
  isSelected = false,
  is_latest = false,
  go_to_compliance = false,
}: Props) => {
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(5 * 60);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);

  const thumbnailPluginInstance = thumbnailPlugin();

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "projects",
      projectID,
      "document",
      documentID,
      "version",
      versionID,
      "compliance-result",
      "status",
    ],
    queryFn: () =>
      getDocumentComparisionsStatusByDocumentId({
        version_id: versionID,
      }),
    refetchInterval: 60 * 1000,
    gcTime: 60 * 1000 * 5,
  });

  // Fetch PDF URL from compliance result if not provided directly
  const { data: complianceData } = useQuery({
    queryKey: [
      "projects",
      projectID,
      "document",
      documentID,
      "versions",
      versionID,
      "compliance-result",
      "pdf-preview",
    ],
    queryFn: () =>
      getDocumentComplianceResultByDocumentId({
        version_id: versionID,
      }),
    enabled: !pdfUrl && !!projectID && !!documentID && !!versionID,
  });

  // Set PDF URL from either prop or compliance data
  useEffect(() => {
    if (pdfUrl) {
      setPdfPreviewUrl(pdfUrl);
    } else if (complianceData?.version?.gcp_path) {
      setPdfPreviewUrl(complianceData.version.gcp_path);
    }
  }, [pdfUrl, complianceData]);

  const formatTime = (seconds: number) => {
    const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
    const secs = String(seconds % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const handleClick = () => {
    // Selection mode - just call the onClick callback
    if (mode === "selection" && onClick) {
      onClick(versionID, documentID, projectID);
      return;
    }

    // Navigation mode - existing logic
    if (mode === "navigation") {
      if (role === "owner") {
        if (isLoading || isError) return;
        if (status === "in_compliance_review") {
          navigate(
            `/projects/${projectID}/document/${documentID}/version/${versionID}/0/review`
          );
          return;
        }
        if (status === "not_approved") {
          navigate(
            `/projects/${projectID}/document/${documentID}/version/${versionID}/1/review`
          );
          return;
        }
        if (status === "approved") {
          navigate(
            `/projects/${projectID}/document/${documentID}/version/${versionID}/2/review`
          );
          return;
        }
        if (
          status === "ai_compliance_review_completed" ||
          data?.status === "done"
        ) {
          navigate(
            `/projects/${projectID}/document/${documentID}/version/${versionID}/compliance-result`
          );
          return;
        }
      }
      if (role === "reviewer") {
        if (status === "ai_compliance_review_completed" || go_to_compliance) {
          navigate(
            `/projects/${projectID}/document/${documentID}/version/${versionID}/compliance-result`
          );
          return;
        } else {
          navigate(
            `/projects/${projectID}/document/${documentID}/version/${versionID}/review/cr`
          );
          return;
        }
      }
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const renderPdfPreview = () => {
    if (!pdfPreviewUrl) {
      return (
        <div className="bg-[#EDEEF1] rounded-lg w-full h-24 flex items-center justify-center text-[#979797] text-[12px]">
          PDF Preview
        </div>
      );
    }

    return (
      <div className="bg-[#EDEEF1] rounded-lg w-full h-24 overflow-hidden">
        <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
          <div className="w-full h-full">
            <Viewer
              fileUrl={pdfPreviewUrl}
              plugins={[thumbnailPluginInstance]}
              defaultScale={0.4}
              theme={{
                theme: "light",
              }}
              renderError={() => (
                <div className="flex items-center justify-center h-full text-[#979797] text-[12px]">
                  PDF Preview Error
                </div>
              )}
              renderLoader={() => (
                <div className="flex items-center justify-center h-full text-[#342a2a] text-[12px]">
                  Loading PDF...
                </div>
              )}
            />
          </div>
        </Worker>
      </div>
    );
  };

  // Dynamic styling based on selection state
  // Replace the dynamic styling and border logic with this:

  // Dynamic styling based on selection state - remove border class when selected
  const cardClasses = `
  bg-[#FAFAFA] rounded-2xl p-4 flex flex-col justify-start shadow-sm hover:shadow-md transition cursor-pointer w-full min-h-48 lg:min-h-64 sm:min-h-44
`.trim();

  // Apply gradient border only when selected
  const cardStyle = isSelected
    ? {
        border: "2px solid transparent",
        backgroundImage:
          "linear-gradient(white, white), linear-gradient(104.37deg, #06B1ED -69.65%, #04C282 128.11%)",
        backgroundOrigin: "border-box",
        backgroundClip: "padding-box, border-box",
      }
    : {};

  return (
    <div onClick={handleClick} className={cardClasses} style={cardStyle}>
      {/* Rest of your component remains the same */}
      {/* Top Section: Title + Status */}
      <div className="flex justify-between items-start">
        <h3 className="dm-paragraph1 text-[#111827] line-clamp-2 flex-1">
          {title}
        </h3>
        {/* Selection indicator */}
        {mode === "selection" && isSelected && (
          <div className="w-4 h-4 rounded-full flex items-center justify-center ml-2">
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </div>
        )}
      </div>

      {/* Uploaded on / Received on directly under title */}
      <p className="mt-1 text-[12px] text-[#585A64] font-[500]">
        {role === "owner"
          ? date
            ? `Uploaded on: ${date}`
            : ""
          : date
          ? `Received on: ${date}`
          : ""}
      </p>

      {/* Middle Section: PDF Preview */}
      <div className="flex flex-col items-center justify-center my-3 sm:hidden lg:flex flex-1">
        {renderPdfPreview()}
      </div>
      {data?.status === "processing" && (
        <div className="flex justify-between items-center mt-2 bg-[#EDEEF199] px-2 py-1 rounded-xl">
          <span className="text-[#373A45] text-[12px] font-[400]">
            Running analysis...
          </span>
          <p className="text-[#14996C] text-[9px] font-[400] border border-[#14996C] rounded-xl px-2 py-1 bg-[#E8FBF5] flex items-center justify-center gap-x-1">
            <Timer size={10} /> {formatTime(timeLeft)}
          </p>
        </div>
      )}
      {is_latest && (
        <>
          {role === "owner" && (
            <>
              <p
                className={cn(
                  "text-[10px] text-[#8A6A19] font-[500] bg-[#FEEBBE] rounded-xl px-2 py-1 mt-1 border border-[#E4AF29] w-fit",
                  StatusStyles[status as keyof typeof StatusStyles]
                )}
              >
                {status
                  ? DocumentVersionStatus[
                      status as keyof typeof DocumentVersionStatus
                    ]
                  : status}
              </p>
            </>
          )}
          {role === "reviewer" && status && (
            <div className="flex justify-end mt-2">
              <span
                className={`text-xs px-3 py-1 border border-gray-200 rounded-full font-medium ${
                  StatusStyles[status as keyof typeof StatusStyles]
                }`}
              >
                {status
                  ? DocumentVersionStatus[
                      status as keyof typeof DocumentVersionStatus
                    ]
                  : status}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DocumentVersionCard;
