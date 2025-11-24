import ForwardFileModal from "@/components/common/ForwardFileModal";
import SendFileDropdown from "@/components/documents/SendFileDropdown";
import { Spinner } from "@/components/ui/spinner";
import { downloadPdfFromGcp } from "@/lib/helper/pdf";
import {
  createCommentByDocumentId,
  downloadDocumentReport,
  getAllCommentsByDocumentId,
  getDocumentVersionByVersionId,
  markCommentasDoneByCommentId,
  replyCommentasDoneByCommentId,
  reRunAICompliance,
} from "@/lib/services/document.service";
import { getUser, getUserDocumentbyID } from "@/lib/services/user.service";
import { DateESTFormatter } from "@/lib/utils";
import { SpecialZoomLevel, Viewer, Worker } from "@react-pdf-viewer/core";
import {
  highlightPlugin,
  type RenderHighlightContentProps,
  type RenderHighlightsProps,
  type RenderHighlightTargetProps,
} from "@react-pdf-viewer/highlight";
import { thumbnailPlugin } from "@react-pdf-viewer/thumbnail";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Check, CircleCheck, MessageSquareText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const ComplianceReviewPage = () => {
  const { projectID, documentID, versionID } = useParams();
  const navigate = useNavigate();
  const [selectedRecipient, setSelectedRecipient] = useState<string>("");
  const [activePanel, setActivePanel] = useState<"project" | "comments">(
    "project"
  );
  const [showComments, setShowComments] = useState<string | null>(null);
  const [reply, setReply] = useState<string>("");
  const [replyingComment, setReplyingComment] = useState<string | null>(null);

  const viewerRef = useRef<any>(null);
  const highlightPluginRef = useRef<any>(null);

  const thumbnailPluginInstance = thumbnailPlugin();
  const { Thumbnails } = thumbnailPluginInstance;

  const calculateModalPosition = (selectionRegion: any) => {
    const selectionBottom = selectionRegion.top + selectionRegion.height;

    // Check if there's enough space below (if selection is in upper 70% of page)
    if (selectionRegion.top < 70) {
      return {
        top: `${selectionBottom}%`,
        transform: "translate(0, 8px)",
      };
    }
    // If selection is in lower part of page, position above
    else {
      return {
        top: `${selectionRegion.top}%`,
        transform: "translate(0, -100%) translate(0, -8px)",
      };
    }
  };

  const highlightPluginInstance = highlightPlugin({
    renderHighlightTarget: (props: RenderHighlightTargetProps) => {
      if (
        !(
          UserData &&
          VersionData?.document.assigned_reviewers?.includes(UserData._id) &&
          VersionData?.is_latest
        )
      ) {
        return <></>;
      }

      const modalPosition = calculateModalPosition(props.selectionRegion);

      return (
        <div
          style={{
            background: "#fff",
            border: "1px solid #ccc",
            borderRadius: "8px",
            cursor: "pointer",
            left: `${props.selectionRegion.left}%`,
            position: "absolute",
            top: modalPosition.top,
            transform: modalPosition.transform,
            zIndex: 1000,
            padding: "8px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            minWidth: "300px",
          }}
        >
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-semibold">
              {UserData?.name[0] || "Y"}
            </div>
            <span className="text-sm text-gray-700">Add a comment</span>
          </div>

          <textarea
            rows={2}
            style={{
              width: "100%",
              border: "1px solid #ccc",
              borderRadius: "4px",
              padding: "8px",
              fontSize: "12px",
              resize: "vertical",
            }}
            placeholder="Add your comment here..."
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.ctrlKey) {
                const comment = (e.target as HTMLTextAreaElement).value.trim();
                if (comment) {
                  handleAddComment(
                    comment,
                    props.selectionRegion.pageIndex !== undefined
                      ? props.selectionRegion.pageIndex
                      : 0,
                    {
                      height: props.selectionRegion.height,
                      left: props.selectionRegion.left,
                      page_index: props.selectionRegion.pageIndex,
                      top: props.selectionRegion.top,
                      width: props.selectionRegion.width,
                      selected_text: props.selectedText,
                    }
                  );
                  props.cancel();
                }
              }
            }}
          />

          <div style={{ marginTop: "8px", textAlign: "right" }}>
            <button
              style={{
                backgroundColor: "#374151",
                border: "none",
                borderRadius: "4px",
                color: "#fff",
                padding: "6px 12px",
                marginRight: "8px",
                fontSize: "12px",
                cursor: "pointer",
              }}
              onClick={() => {
                const textarea = document.querySelector("textarea");
                const comment = textarea?.value.trim();
                if (comment) {
                  handleAddComment(
                    comment,
                    props.selectionRegion.pageIndex !== undefined
                      ? props.selectionRegion.pageIndex
                      : 0,
                    {
                      height: props.selectionRegion.height,
                      left: props.selectionRegion.left,
                      page_index: props.selectionRegion.pageIndex,
                      top: props.selectionRegion.top,
                      width: props.selectionRegion.width,
                      selected_text: props.selectedText,
                    }
                  );
                  props.cancel();
                }
              }}
            >
              Comment
            </button>
            <button
              style={{
                backgroundColor: "#e5e7eb",
                border: "none",
                borderRadius: "4px",
                padding: "6px 12px",
                fontSize: "12px",
                cursor: "pointer",
              }}
              onClick={props.cancel}
            >
              Cancel
            </button>
          </div>
        </div>
      );
    },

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

  const { data: UserData } = useQuery({
    queryKey: ["user", "me"],
    queryFn: getUser,
  });

  const { data: OwnerData } = useQuery({
    queryKey: ["user", "owner", VersionData?.owner_id],
    queryFn: () =>
      getUserDocumentbyID({
        userID: VersionData?.owner_id || "",
      }),
    enabled:
      !!versionID && !!documentID && !!projectID && !!VersionData?.owner_id,
  });

  const { data: CommentsData, refetch: RefetchComments } = useQuery({
    queryKey: [
      "projects",
      projectID,
      "document",
      documentID,
      "versions",
      versionID,
      "comments",
      "",
    ],
    queryFn: () =>
      getAllCommentsByDocumentId({
        version_id: versionID!,
        sort_by: "",
      }),
  });

  const { mutate: CreateComment } = useMutation({
    mutationKey: [
      "projects",
      projectID,
      "document",
      documentID,
      "versions",
      versionID,
      "comments",
      "create",
    ],
    mutationFn: createCommentByDocumentId,
    onSuccess: () => {
      RefetchComments();
      toast.success("Comment Added Successfully", {
        style: {
          borderBottom: "4px solid #22c55e",
        },
      });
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
      RefetchComments();
      setReply("");
      setReplyingComment(null);
    },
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
      RefetchComments();
    },
  });

  const { mutate: ReRunAICompliance, isPending: isRunningAICompliance } =
    useMutation({
      mutationKey: [
        "projects",
        projectID,
        "document",
        documentID,
        "versions",
        versionID,
        "ai-compliance",
      ],
      mutationFn: reRunAICompliance,
      onSuccess: () => {
        toast.success("AI Compliance run successfully", {
          style: {
            borderBottom: "4px solid #22c55e",
          },
        });
        navigate(`/projects/${projectID}/document/${documentID}/ai-review`);
      },
      onError: () => {
        toast.error("Error running AI Commplaince", {
          style: {
            borderBottom: "4px solid #ef4444",
          },
        });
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
    // onError: () => {
    //   toast.error("Error downloading Complaince Report", {
    //     style: {
    //       borderBottom: "4px solid #ef4444",
    //     },
    //   });
    // },
  });

  const handleAddComment = async (
    comment: string,
    page_number: number,
    selection_region: {
      left: number;
      top: number;
      width: number;
      height: number;
      page_index: number;
      selected_text: string;
    }
  ) => {
    if (UserData) {
      await CreateComment({
        version_id: versionID!,
        comment,
        page_number,
        selection_region,
        commenter_id: UserData._id,
        commenter_name: UserData.name,
      });
    } else {
      toast.error("User not Valid", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
    }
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

  const isProjectPanelActive = activePanel === "project";
  const isCommentsPanelActive = activePanel === "comments";

  const renderSidePanelContent = () => (
    <>
      {isProjectPanelActive && (
        <div className="flex flex-col p-2 h-full pb-28 lg:pb-0">
          <h2 className="text-2xl lg:block sm:hidden font-semibold bg-gradient-to-r from-[#268DB1] to-[#1CD798] bg-clip-text text-transparent mb-4 pl-2">
            About the project
          </h2>

          <hr className="sm:hidden lg:flex lg:border-t lg:border-gray-200 w-full mt-2 mb-4" />

          <div className="space-y-5 text-sm text-gray-700">
            <div>
              <span className="text-xs text-gray-500">
                Anticipated first use
              </span>
              <div className="flex items-center gap-2 mt-1">
                <img src="/calen.svg" alt="" className="w-5 h-5" />
                <span className="font-medium">
                  {new Date(
                    VersionData?.document.first_use_date ?? ""
                  ).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div>
              <span className="text-xs text-gray-500">
                “As of” date of content
              </span>
              <div className="flex items-center gap-2 mt-1">
                <img src="/calen.svg" alt="" className="w-5 h-5" />
                <span className="font-medium">
                  {new Date(
                    VersionData?.document.as_of_date ?? ""
                  ).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div>
              <span className="text-xs text-gray-500">Project owner</span>
              <div className="flex items-center gap-2 mt-1">
                <img src="/icon (24).svg" alt="" className="w-5 h-5" />
                <span className="font-medium">{OwnerData?.name}</span>
              </div>
            </div>

            <div>
              <span className="text-xs text-gray-500">Target audience</span>
              <div className="flex items-center gap-2 mt-1">
                <img src="/icon (19).svg" alt="" className="w-5 h-5" />
                <span className="font-medium">
                  {VersionData?.document.target_audience}
                </span>
              </div>
            </div>

            <div>
              <span className="text-xs text-gray-500">
                Content update frequency
              </span>
              <div className="flex items-center gap-2 mt-1">
                <img src="/icon (20).svg" alt="" className="w-5 h-5" />
                <span className="font-medium">
                  {VersionData?.document.content_update_freq}
                </span>
              </div>
            </div>

            <div>
              <span className="text-xs text-gray-500">Product mention</span>
              <div className="flex items-center gap-2 mt-1">
                <img src="/icon (22).svg" alt="" className="w-5 h-5" />
                <span className="font-medium">
                  {Array.isArray(VersionData?.document.product_mention) &&
                  VersionData.document.product_mention.length > 0
                    ? VersionData.document.product_mention.join(", ")
                    : "NA"}
                </span>
              </div>
            </div>

            <div>
              <span className="text-xs text-gray-500">Project category</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {VersionData?.document.product_mention.map(
                  (category, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-gray-100 rounded-full text-xs font-medium"
                    >
                      {category}
                    </span>
                  )
                )}
              </div>
            </div>
            {VersionData?.owner_comment &&
              VersionData?.owner_comment !== "" && (
                <div>
                  <span className="text-xs text-gray-500">Owner Comments</span>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {VersionData?.owner_comment}
                  </div>
                </div>
              )}

            {/* Download button only for small screens */}
            <div className="mt-6 block lg:hidden">
              <button
                className="px-4 py-2 bg-[#373A45] text-white rounded-md flex items-center justify-center gap-2"
                onClick={handleDownload}
              >
                Download document
                <img
                  src="/download.svg"
                  alt="Download Icon"
                  className="w-5 h-5"
                />
              </button>
            </div>
          </div>

          {/* Buttons only for large screen */}
          {UserData &&
            VersionData?.document.assigned_reviewers?.includes(UserData._id) &&
            VersionData?.is_latest &&
            VersionData?.status !== "in_ai_compliance_review" &&
            VersionData?.status !== "draft" &&
            VersionData?.status !== "not_approved" &&
            VersionData?.status !== "approved" && (
              <div className="mt-auto pt-6  flex-row gap-3 hidden lg:flex">
                <button
                  onClick={() => {
                    ReRunAICompliance({
                      document_id: documentID!,
                      version_id: versionID!,
                    });
                  }}
                  className="w-full px-4 py-2 border text-sm font-medium text-gray-700 rounded-md hover:bg-gray-100 flex items-center justify-center"
                >
                  {isRunningAICompliance ? (
                    <Spinner size="sm" className="bg-black" />
                  ) : (
                    <>
                      Run compliance check
                      <img src="/star.svg" alt="Run" className="w-4 h-4 ml-2" />
                    </>
                  )}
                </button>
                <SendFileDropdown
                  onChange={setSelectedRecipient}
                  className="w-full h-10"
                />
              </div>
            )}
        </div>
      )}

      {isCommentsPanelActive && (
        <div className="flex flex-col h-full">
          <div className="flex gap-x-1 items-center mb-3">
            <div
              className="w-8 h-8 flex items-center justify-center border border-[#EBEBEB] rounded mr-3 hover:bg-gray-50"
              onClick={() => {
                setActivePanel("project");
              }}
            >
              <FaArrowLeft className="text-gray-700" />
            </div>
            <h2 className="text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-[#268DB1] to-[#1CD798]">
              Comments
            </h2>
          </div>
          <hr className="border-t border-gray-200 mb-4" />
          <div className="flex flex-col gap-4 overflow-y-scroll h-full">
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
                          <p className="text-gray-700 text-[12px]">
                            {rep.reply}
                          </p>
                        </div>
                      ))}

                      {!comment.is_resolved &&
                        replyingComment != comment._id && (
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
                              replier_id: UserData?._id || "",
                              replier_name: UserData?.name || "",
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
      )}
    </>
  );

  return (
    <div className="flex gap-6 bg-gray-100 h-screen">
      {/* LEFT Section */}
      <div className="flex-1 border lg:mt-6 lg:mb-6 lg:rounded-r-2xl p-6 bg-white flex flex-col w-full sm:p-0">
        <div className="flex items-center justify-between lg:mb-2">
          <button
            className="flex sm:p-6 items-center text-xl font-semibold hover:text-gray-600 transition-colors"
            onClick={() => navigate(-1)}
          >
            <div className="w-8 h-8 flex items-center justify-center border border-[#EBEBEB] rounded mr-3 hover:bg-gray-50">
              <FaArrowLeft className="text-gray-700" />
            </div>
            <h1 className="text-xl font-semibold text-gray-900">
              {VersionData?.document.document_name}
            </h1>
          </button>
          {UserData?._id &&
            VersionData?.document.assigned_reviewers?.includes(UserData._id) &&
            VersionData?.is_latest &&
            VersionData?.status !== "in_ai_compliance_review" &&
            VersionData?.status !== "draft" &&
            VersionData?.status !== "approved" && (
              <button
                onClick={() => setActivePanel("comments")}
                className="px-4 sm:hidden lg:flex py-1 border rounded-xl text-sm font-medium text-gray-700 mr-6 hover:bg-gray-100 flex items-center ml-auto"
              >
                Add/View comments
                <img
                  src="/icon (23).svg"
                  alt="Comment"
                  className="w-4 h-4 ml-2"
                />
              </button>
            )}
          <div className="hidden lg:flex gap-3 items-center mr-4">
            <button
              className="px-4 py-2 bg-[#373A45] text-white rounded-md flex items-center justify-center gap-2"
              onClick={handleDownload}
            >
              Download document
              <img
                src="/download.svg"
                alt="Download Icon"
                className="w-5 h-5"
              />
            </button>
          </div>
        </div>

        <hr className="sm:hidden border-t border-gray-200 w-full mb-4" />

        {/* Top Bar in Tablet View */}
        <div className=" lg:hidden bg-white p-2 rounded-md mb-2 flex justify-between items-center">
          {UserData &&
            VersionData?.document.assigned_reviewers?.includes(UserData._id) &&
            VersionData?.is_latest &&
            VersionData?.status !== "in_ai_compliance_review" &&
            VersionData?.status !== "draft" &&
            VersionData?.status !== "approved" && (
              <button
                onClick={() => setActivePanel("comments")}
                className="px-4 ml-64 py-1 border rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100 flex items-center"
              >
                Add/View comments
                <img
                  src="/icon (23).svg"
                  alt="Comment"
                  className="w-4 h-4 ml-2"
                />
              </button>
            )}
          <h2 className="text-2xl mr-20 font-semibold bg-gradient-to-r from-[#268DB1] to-[#1CD798] bg-clip-text text-transparent">
            About the project
          </h2>
        </div>

        <div className="flex flex-col md:flex-row gap-4 flex-1 overflow-y-auto lg:bg-white sm:bg-gray-100">
          {/* Document Preview */}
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
                      plugins={[
                        thumbnailPluginInstance,
                        highlightPluginInstance,
                      ]}
                    />
                  </div>
                ) : (
                  <p>Preview not supported for this file type.</p>
                )}
              </div>
            </Worker>
          </div>

          {/* Inline Side Panel (Tablet and below) */}
          <div className="w-full md:w-[40%] bg-white p-4 block lg:hidden">
            {renderSidePanelContent()}
          </div>
        </div>
      </div>

      {/* Right Side Panel (for large screens only) */}
      <div className="w-[30%] bg-white rounded-l-2xl mt-6 mb-6 p-6 border flex-col h-[calc(100vh-3rem)] hidden lg:flex">
        {renderSidePanelContent()}
      </div>

      {/* Fixed action bar for small screens */}
      {UserData &&
        VersionData?.document.assigned_reviewers?.includes(UserData._id) &&
        VersionData?.is_latest &&
        VersionData?.status !== "in_ai_compliance_review" &&
        VersionData?.status !== "draft" &&
        VersionData?.status !== "not_approved" &&
        VersionData?.status !== "approved" && (
          <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#9FDAC6] h-24 px-4 flex justify-between items-center gap-4 lg:hidden">
            <div className="w-1/2 pr-2">
              <button
                onClick={() => toast("Running compliance check...")}
                className="w-full px-4 py-2 border text-sm font-medium text-gray-700 rounded-md hover:bg-gray-100 flex items-center justify-center h-12"
              >
                Run compliance check
                <img src="/star.svg" alt="Run" className="w-4 h-4 ml-2" />
              </button>
            </div>
            <div className="w-1/2 pl-2">
              <button
                onClick={() => toast("Sending file...")}
                className="w-full px-4 py-2 bg-[#00C29D] text-white text-sm font-medium rounded-md hover:bg-[#00a88a] h-12"
              >
                Send file to
              </button>
            </div>
          </div>
        )}

      <ForwardFileModal
        type={selectedRecipient}
        open={!!selectedRecipient}
        setOpen={() => {
          setSelectedRecipient("");
        }}
        document_id={documentID!}
      />
    </div>
  );
};

export default ComplianceReviewPage;
