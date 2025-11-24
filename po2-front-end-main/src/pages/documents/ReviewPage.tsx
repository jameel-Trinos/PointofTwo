import SortDropdown from "@/components/common/SortDropdown";
import { downloadPdfFromGcp } from "@/lib/helper/pdf";
import {
  downloadDocumentReport,
  getAllCommentsByDocumentId,
  getDocumentVersionByVersionId,
  markCommentasDoneByCommentId,
  replyCommentasDoneByCommentId,
} from "@/lib/services/document.service";
import { getUser } from "@/lib/services/user.service";
import { DateESTFormatter } from "@/lib/utils";
import { SpecialZoomLevel, Viewer, Worker } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";
import {
  highlightPlugin,
  type RenderHighlightContentProps,
  type RenderHighlightsProps,
} from "@react-pdf-viewer/highlight";
import "@react-pdf-viewer/highlight/lib/styles/index.css";
import { thumbnailPlugin } from "@react-pdf-viewer/thumbnail";
import "@react-pdf-viewer/thumbnail/lib/styles/index.css";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Check, CircleCheck, MessageSquareText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";

const ReviewPage = () => {
  const { projectID, documentID, versionID, type } = useParams();
  const navigate = useNavigate();

  const [sortOption, setSortOption] = useState<string>("");
  const [reply, setReply] = useState<string>("");
  const [showComments, setShowComments] = useState<string | null>(null);
  const [replyingComment, setReplyingComment] = useState<string | null>(null);

  const viewerRef = useRef<any>(null);
  const highlightPluginRef = useRef<any>(null);

  const thumbnailPluginInstance = thumbnailPlugin();
  const { Thumbnails } = thumbnailPluginInstance;

  const highlightPluginInstance = highlightPlugin({
    renderHighlightContent: (props: RenderHighlightContentProps) => (
      <div
        style={{
          backgroundColor: "#fff",
          border: "1px solid #ccc",
          borderRadius: "8px",
          padding: "12px",
          minWidth: "250px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        }}
      >
        <div className="flex items-center space-x-2 mb-2">
          <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-semibold">
            Y
          </div>
          <span className="text-xs text-gray-600">Your comment</span>
        </div>
        <p style={{ fontSize: "13px", color: "#374151", lineHeight: "1.4" }}>
          {props.selectedText}
        </p>
      </div>
    ),

    renderHighlights: (props: RenderHighlightsProps) => (
      <div>
        {CommentsData &&
          CommentsData.filter(
            (comment) => comment.selection_region.page_index === props.pageIndex
          ).map((comment, idx) => (
            <div
              key={`highlight-${comment._id}-${idx}`}
              className={`highlight-${comment._id}`}
              id={comment._id}
              data-highlight-id={comment._id}
              data-page-index={props.pageIndex}
              style={Object.assign(
                {},
                {
                  background: "rgba(255, 255, 0, 0.4)",
                  opacity: 0.6,
                  cursor: "pointer",
                  position: "absolute",
                  borderRadius: "2px",
                  transition: "all 0.2s ease",
                  border: "1px solid rgba(255, 255, 0, 0.8)",
                },
                props.getCssProperties(
                  {
                    left: comment.selection_region.left,
                    top: comment.selection_region.top,
                    width: comment.selection_region.width,
                    height: comment.selection_region.height,
                    pageIndex: comment.selection_region.page_index,
                  },
                  props.rotation
                )
              )}
              onClick={(e) => {
                e.stopPropagation();
                // Optional: You can scroll to the comment in the sidebar here
                const commentElement = document.querySelector(
                  `[data-comment-id="${comment._id}"]`
                );
                if (commentElement) {
                  commentElement.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                  });
                }
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = "0.8";
                e.currentTarget.style.background = "rgba(255, 255, 0, 0.6)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = "0.6";
                e.currentTarget.style.background = "rgba(255, 255, 0, 0.4)";
              }}
              title={`Comment: ${comment.comment}`}
            />
          ))}
      </div>
    ),
  });

  const { data: User } = useQuery({
    queryKey: ["user", "me"],
    queryFn: getUser,
  });

  const { data: VersionData } = useQuery({
    queryKey: [
      "projects",
      projectID,
      "document",
      documentID,
      "versions",
      versionID,
    ],
    queryFn: () =>
      getDocumentVersionByVersionId({
        version_id: versionID!,
      }),
  });

  const { data: CommentsData, refetch } = useQuery({
    queryKey: [
      "projects",
      projectID,
      "document",
      documentID,
      "versions",
      versionID,
      "comments",
      sortOption,
    ],
    queryFn: () =>
      getAllCommentsByDocumentId({
        version_id: versionID!,
        sort_by: sortOption,
      }),
  });

  const { mutate: ResolveComments } = useMutation({
    mutationKey: [
      "projects",
      projectID,
      "document",
      documentID,
      "versions",
      "comments",
      "resolve",
    ],
    mutationFn: markCommentasDoneByCommentId,
    onSuccess: () => {
      refetch();
    },
  });

  const { mutate: ReplyComments } = useMutation({
    mutationKey: [
      "projects",
      projectID,
      "document",
      documentID,
      "versions",
      "comments",
      "reply",
    ],
    mutationFn: replyCommentasDoneByCommentId,
    onSuccess: () => {
      refetch();
      setReply("");
      setReplyingComment(null);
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

  const handleSort = (option: string) => {
    setSortOption(option);
  };

  const handleDownload = async () => {
    if (!VersionData) {
      return;
    }
    await DownloadReport({ versionID: versionID! });
    await downloadPdfFromGcp(VersionData.gcp_path);
  };

  const handleJumpToHighlight = (commentId: string) => {
    const jumpToPageAndHighlight = () => {
      const pageSelectors = [
        ".rpv-core__page-layer",
        ".rpv-core__page",
        '[data-testid^="core__page-layer-"]',
        ".rpv-page-layer",
      ];

      let pageElements: Element[] = [];
      for (const selector of pageSelectors) {
        pageElements = Array.from(document.querySelectorAll(selector));
        if (pageElements.length > 0) {
          break;
        }
      }

      // Find the comment to get its page index
      const comment = CommentsData?.find((c) => c._id === commentId);
      if (!comment) {
        return;
      }

      const targetPage = pageElements[comment.selection_region.page_index];
      if (targetPage) {
        targetPage.scrollIntoView({ behavior: "smooth", block: "start" });

        setTimeout(() => {
          const highlightElement = document.querySelector(
            `[data-highlight-id="${commentId}"]`
          );

          if (highlightElement && highlightElement instanceof HTMLElement) {
            highlightElement.scrollIntoView({
              behavior: "smooth",
              block: "center",
              inline: "center",
            });

            // Add visual emphasis effect
            const originalBackground = highlightElement.style.background;
            const originalBoxShadow = highlightElement.style.boxShadow;
            const originalBorder = highlightElement.style.border;

            highlightElement.style.background = "rgba(255, 0, 0, 0.8)";
            highlightElement.style.boxShadow =
              "0 0 20px 4px rgba(255, 0, 0, 0.6)";
            highlightElement.style.border = "2px solid rgba(255, 0, 0, 1)";
            highlightElement.style.zIndex = "9999";

            setTimeout(() => {
              highlightElement.style.background = originalBackground;
              highlightElement.style.boxShadow = originalBoxShadow;
              highlightElement.style.border = originalBorder;
              highlightElement.style.zIndex = "";
            }, 2000);
          } else {
            // Search within the target page
            if (targetPage instanceof HTMLElement) {
              const targetHighlight = targetPage.querySelector(
                `[data-highlight-id="${commentId}"]`
              );
              if (targetHighlight && targetHighlight instanceof HTMLElement) {
                targetHighlight.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                });
              }
            }
          }
        }, 1200);
      } else {
        // Try to find highlight directly
        setTimeout(() => {
          const highlightElement = document.querySelector(
            `[data-highlight-id="${commentId}"]`
          );
          if (highlightElement && highlightElement instanceof HTMLElement) {
            highlightElement.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });

            const originalBackground = highlightElement.style.background;
            highlightElement.style.background = "rgba(255, 0, 0, 0.8)";
            highlightElement.style.boxShadow =
              "0 0 20px 4px rgba(255, 0, 0, 0.6)";

            setTimeout(() => {
              highlightElement.style.background = originalBackground;
              highlightElement.style.boxShadow = "";
            }, 3000);
          }
        }, 500);
      }
    };

    jumpToPageAndHighlight();
  };

  useEffect(() => {
    highlightPluginRef.current = highlightPluginInstance;
  }, [highlightPluginInstance]);

  const renderRightSection = () => {
    if (type == "2") {
      return (
        <div className="w-[25%] sm:hidden bg-white rounded-l-4xl lg:flex flex-col px-6 py-6 relative">
          <h2 className="text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#268DB1] to-[#1CD798] mb-4">
            Current Status
          </h2>
          <hr className="border-t border-gray-200 mb-6" />
          <div className="flex-1 flex flex-col items-center justify-center">
            <img
              src="/Capa_1.svg"
              alt="Under Review"
              className="w-22 h-22 mb-12"
            />
            <p className="text-center mb-56 text-gray-600">
              Material requires regulatory filing and has not yet been filed.
              The file can be used concurrently.
            </p>
          </div>
          <button
            className="px-4 py-2 bg-[#373A45] text-white rounded-md flex items-center justify-center gap-2"
            onClick={handleDownload}
          >
            Download document
            <img src="/download.svg" alt="Download Icon" className="w-5 h-5" />
          </button>
        </div>
      );
    }

    if (type == "0") {
      return (
        <div className="w-[25%] sm:w-[35%] bg-white rounded-l-4xl flex flex-col px-6 py-6 relative">
          <h2 className="text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#268DB1] to-[#1CD798] mb-4">
            Review comments
          </h2>
          <hr className="border-t border-gray-200 mb-6" />
          <div className="flex-1 flex flex-col items-center justify-center">
            <img
              src="/Inrev.svg"
              alt="Under Review"
              className="w-22 h-22 mb-12"
            />
            <p className="text-center mb-56 text-gray-600">
              Your document is under review. We'll notify you once the
              compliance reviewer responds.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="hidden lg:flex w-[25%] sm:w-[35%] bg-white rounded-lg p-6  flex-col gap-6  overflow-y-auto relative">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#268DB1] to-[#1CD798]">
            Review comments
          </h2>
          <SortDropdown onSelect={handleSort} />
        </div>
        <hr className="border-t border-gray-200 mb-3" />
        <div className="flex flex-col gap-4 overflow-y-scroll h-full">
          {VersionData?.reviewer_comment &&
            VersionData?.reviewer_comment !== "" && (
              <div className="p-4 border rounded-lg shadow-sm hover:shadow-md transition-shadow bg-[#F9FAFB]">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 text-blue-700 font-bold w-8 h-8 rounded-full flex items-center justify-center">
                      <span className="text-xs">R</span>
                    </div>
                    <p className="font-semibold text-gray-800">
                      Reviewer Comment
                    </p>
                  </div>
                </div>
                <p className="text-gray-700 text-sm ml-10" onClick={() => {}}>
                  {VersionData?.reviewer_comment}
                </p>
              </div>
            )}
          {CommentsData &&
            CommentsData?.map((comment) => (
              <div
                key={comment._id}
                data-comment-id={comment._id}
                className="p-4 border rounded-lg shadow-sm hover:shadow-md transition-shadow bg-[#F9FAFB]"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 text-blue-700 font-bold w-8 h-8 rounded-full flex items-center justify-center">
                      <span className="text-xs">
                        {comment.commenter_name[0]}
                      </span>
                    </div>
                    <p className="font-semibold text-gray-800">
                      {comment.commenter_name}
                    </p>
                  </div>
                  {comment.commenter_name !== "You" && (
                    <span className="text-[10px] text-gray-600 border border-gray-300 px-2 py-1 rounded-full">
                      Compliance reviewer
                    </span>
                  )}
                </div>
                <p
                  className="text-gray-700 text-sm ml-10"
                  onClick={() => {
                    handleJumpToHighlight(comment._id);
                  }}
                >
                  → {comment.comment}
                </p>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500 ml-10 mt-2">
                    {DateESTFormatter(comment.created_at)}
                  </p>
                  <div className="flex items-center gap-x-2 cursor-pointer">
                    {!comment.is_resolved ? (
                      <div
                        className="text-[12px] text-gray-500 flex items-center gap-x-1"
                        onClick={() => {
                          ResolveComments({
                            commentID: comment._id,
                          });
                        }}
                      >
                        <Check size={12} />
                        Mark as done
                      </div>
                    ) : (
                      <div className="flex items-center gap-x-1 text-[#28652B] text-[12px]">
                        <CircleCheck size={14} />
                        Resolved
                      </div>
                    )}
                    {comment.replies.length == 0 &&
                      replyingComment != comment._id && (
                        <button
                          className="text-white rounded-lg py-1 px-2 text-[12px] flex items-center gap-x-1"
                          style={{
                            background:
                              "linear-gradient(104.37deg, #06B1ED -69.65%, #04C282 128.11%)",
                          }}
                          onClick={() => {
                            setReplyingComment(comment._id);
                          }}
                        >
                          <MessageSquareText size={12} />
                          Comment
                        </button>
                      )}
                    {comment.replies.length > 0 && (
                      <button
                        className="px-2 py-1 bg-[#373A45] text-white rounded-md flex items-center justify-center gap-2 text-[12px]"
                        onClick={() => {
                          setShowComments(showComments ? null : comment._id);
                        }}
                      >
                        {showComments == comment._id
                          ? "Hide comments"
                          : "Show comments"}
                      </button>
                    )}
                  </div>
                </div>
                {showComments == comment._id && (
                  <div className="mt-3 flex flex-col items-center w-full p-2">
                    {comment.replies.map((rep, in_) => (
                      <div
                        key={"comment-" + comment._id + "-reply-" + in_}
                        className="w-[85%] mb-2"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="bg-blue-100 text-blue-700 font-bold w-4 h-4 rounded-full flex items-center justify-center">
                              <span className="text-xs">
                                {rep.replier_name[0]}
                              </span>
                            </div>
                            <p className="font-semibold text-gray-800 text-[14px]">
                              {rep.replier_name}
                            </p>
                          </div>
                          <p className="text-[10px] text-gray-500 ml-10 mt-2">
                            {DateESTFormatter(rep.created_at)}
                          </p>
                        </div>
                        <p className="text-gray-700 text-[12px]">{rep.reply}</p>
                      </div>
                    ))}

                    {!comment.is_resolved && replyingComment != comment._id && (
                      <div className="flex items-center justify-end w-[90%] mt-2">
                        <button
                          className="text-white rounded-lg py-1 px-2 text-[12px] flex items-center gap-x-1"
                          style={{
                            background:
                              "linear-gradient(104.37deg, #06B1ED -69.65%, #04C282 128.11%)",
                          }}
                          onClick={() => {
                            setReplyingComment(comment._id);
                          }}
                        >
                          <MessageSquareText size={12} />
                          Comment
                        </button>
                      </div>
                    )}
                  </div>
                )}
                {replyingComment == comment._id && (
                  <div className="mt-3 bg-white p-3 rounded-md">
                    <textarea
                      rows={4}
                      placeholder="Type your thoughts.."
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      className="w-full px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0D8AB5] resize-none text-[14px]"
                    />
                    <div className="flex items-center justify-end gap-x-3 mt-1">
                      <button
                        className="px-2 py-1 border border-gray-300 text-gray-700 rounded-[8px] hover:bg-gray-100 text-[12px]"
                        onClick={() => {
                          setReplyingComment(null);
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        className="px-2 py-1 bg-[#373A45] text-white rounded-[8px] flex items-center justify-center gap-2  text-[12px]"
                        onClick={() => {
                          ReplyComments({
                            commentID: comment._id,
                            replier_id: User?._id || "",
                            replier_name: User?.name || "",
                            reply: reply,
                          });
                        }}
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-gray-100 lg:py-6 gap-6 relative">
      <div className="w-[75%] sm:w-full bg-white lg:rounded-r-3xl flex flex-col overflow-hidden">
        <div className="p-6 lg:border-b border-gray-200 flex justify-between items-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-xl font-semibold hover:text-gray-600 transition-colors"
          >
            <div className="w-8 h-8 flex items-center justify-center border border-[#EBEBEB] rounded mr-3 hover:bg-gray-50 ">
              <FaArrowLeft className="text-gray-700" />
            </div>
            {VersionData?.filename || "Project"}
          </button>
        </div>
        <div className="flex-1 flex overflow-hidden">
          <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
            <div className="flex flex-1 overflow-hidden">
              <div className="w-[20%] bg-gray-100 border-r sm:hidden lg:flex border-gray-200 overflow-y-auto p-2">
                <Thumbnails />
              </div>
              {VersionData?.gcp_path ? (
                <div className="flex-1 overflow-y-auto bg-[#fdfdfd] p-6">
                  <Viewer
                    ref={viewerRef}
                    fileUrl={VersionData?.gcp_path || ""}
                    defaultScale={SpecialZoomLevel.PageFit}
                    plugins={[thumbnailPluginInstance, highlightPluginInstance]}
                  />
                </div>
              ) : (
                <p>Preview not supported for this file type.</p>
              )}
            </div>
          </Worker>
        </div>
      </div>
      {renderRightSection()}
    </div>
  );
};

export default ReviewPage;
