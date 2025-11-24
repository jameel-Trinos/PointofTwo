import CreateProjectSidebar from "@/components/projects/CreateProjectSidebar";
import { Spinner } from "@/components/ui/spinner";
import { createVersionsByDocumentId } from "@/lib/services/document.service";
import { createProject } from "@/lib/services/project.service";
import { Viewer, Worker } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";
import { thumbnailPlugin } from "@react-pdf-viewer/thumbnail";
import "@react-pdf-viewer/thumbnail/lib/styles/index.css";
import { useMutation } from "@tanstack/react-query";
import { History } from "lucide-react";
import { useEffect, useState } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { SlArrowRight } from "react-icons/sl";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import gifImage from "/load.gif";

const CreateProject = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [currentProjectID, SetCurrentProjectID] = useState<string | null>(null);
  const [currentDocumentID, SetCurrentDocumentID] = useState<string | null>(
    null
  );
  const [file, setFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [isDraft, setIsDraft] = useState<boolean>(false);
  const [formData, setFormData] = useState<{
    project_id: string;
    project_name: string;
    is_new_project: boolean;
    document_type: string;
    document_name: string;
    first_use_date: string;
    as_of_date: string;
    content_update_freq: string;
    target_audience: string;
    product_mention: string[];
    productMentionChecked: boolean;
  }>({
    project_id: "",
    project_name: "",
    is_new_project: false,
    document_type: "",
    document_name: "",
    first_use_date: "",
    as_of_date: "",
    content_update_freq: "",
    target_audience: "",
    product_mention: [],
    productMentionChecked: false,
  });
  const [showFormFullScreen, setShowFormFullScreen] = useState<boolean>(false);

  const thumbnailPluginInstance = thumbnailPlugin();
  const { Thumbnails } = thumbnailPluginInstance;

  const { mutate: createDocument, isPending: isCreatingDocument } = useMutation(
    {
      mutationKey: ["projects", "create"],
      mutationFn: createProject,
      onSuccess: (data) => {
        if (formData.is_new_project) {
          toast.success("Project created successfully!", {
            style: {
              borderBottom: "4px solid #22c55e",
            },
          });
        }

        toast.success("Document uploaded successfully!", {
          style: {
            borderBottom: "4px solid #22c55e",
          },
        });

        navigate(`/projects/${data.project_id}/document/${data._id}`);
      },
    }
  );

  const {
    mutate: createDocumentVersion,
    isPending: isCreatingDocumentVersion,
  } = useMutation({
    mutationKey: ["projects", "create"],
    mutationFn: createVersionsByDocumentId,
    onSuccess: () => {
      toast.success("Document Version uploaded successfully!", {
        style: {
          borderBottom: "4px solid #22c55e",
        },
      });
      navigate(`/projects/${currentProjectID}/document/${currentDocumentID}`);
    },
  });

  const handleSaveDraft = async () => {
    if (!file) {
      toast.error("Please upload a file before saving as draft.", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (formData.is_new_project == true && formData.project_name == "") {
      toast.error("Please select a valid project or create one.", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (
      formData.is_new_project == false &&
      formData.project_name == "" &&
      formData.project_id == ""
    ) {
      toast.error("Please select a valid project or create one.", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (formData.document_name == "") {
      toast.error("Please add a valid name for the document piece", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (formData.document_type == "") {
      toast.error("Please add a valid document type", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (formData.target_audience == "") {
      toast.error("Please add a valid target audience", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (formData.content_update_freq == "") {
      toast.error("Please add a valid content update frequency", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (formData.first_use_date == "") {
      toast.error("Please add a valid first use date", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (formData.as_of_date == "") {
      toast.error("Please add a valid as of date", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (
      formData.productMentionChecked &&
      formData.product_mention.length == 0
    ) {
      toast.error("Please select product mentions", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    setIsDraft(true);

    if (!currentDocumentID) {
      const requestData = {
        ...formData,
        is_draft: true,
        document_name:
          formData.document_name +
          "_" +
          formData.document_type +
          "_" +
          new Date().toISOString(),
        file: file,
      };
      await createDocument(requestData);
    } else {
      await createDocumentVersion({
        project_id: currentProjectID!,
        project_name: formData.project_name,
        document_id: currentDocumentID!,
        document_name:
          formData.document_name +
          "_" +
          formData.document_type +
          "_" +
          new Date().toISOString(),
        is_draft: true,
        file: file,
      });
    }
  };

  const handleComplianceCheck = async () => {
    console.log(formData);
    if (!file) {
      toast.error("Please upload a file before running PO2 Compliance Check.", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (formData.is_new_project == true && formData.project_name == "") {
      toast.error("Please select a valid project or create one.", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (
      formData.is_new_project == false &&
      formData.project_name == "" &&
      formData.project_id == ""
    ) {
      toast.error("Please select a valid project or create one.", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (formData.document_name == "") {
      toast.error("Please add a valid name for the document piece", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (formData.document_type == "") {
      toast.error("Please add a valid document type", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (formData.target_audience == "") {
      toast.error("Please add a valid target audience", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (formData.content_update_freq == "") {
      toast.error("Please add a valid content update frequency", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (formData.first_use_date == "") {
      toast.error("Please add a valid first use date", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (formData.as_of_date == "") {
      toast.error("Please add a valid as of date", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    if (
      formData.productMentionChecked &&
      formData.product_mention.length == 0
    ) {
      toast.error("Please select product mentions", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    try {
      if (!currentDocumentID) {
        const requestData = {
          ...formData,
          is_draft: false,
          document_name:
            formData.document_name +
            "_" +
            formData.document_type +
            "_" +
            new Date().toISOString(),
          file: file,
        };
        await createDocument(requestData);
      } else {
        await createDocumentVersion({
          project_id: currentProjectID!,
          project_name: formData.project_name,
          document_id: currentDocumentID!,
          document_name:
            formData.document_name +
            "_" +
            formData.document_type +
            "_" +
            new Date().toISOString(),
          is_draft: false,
          file: file,
        });
      }
    } catch (error) {
      console.error("Compliance check failed: ", error);
    }
  };

  const handleContinueClick = () => setShowFormFullScreen(true);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setFile(file);
        setShowFormFullScreen(false);
        setFilePreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadDifferentDocument = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setFile(file);
        setShowFormFullScreen(false);
        setFilePreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    const file = location.state?.file;
    if (file) {
      setFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setFilePreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, [location.state]);

  useEffect(() => {
    const projectID = location.state?.projectID;
    const documentID = location.state?.documentID;
    console.log("projectID : ", projectID);
    console.log("documentID : ", documentID);
    if (projectID) {
      SetCurrentProjectID(projectID);
      setFormData({
        ...formData,
        project_id: projectID,
      });

      if (documentID) {
        SetCurrentDocumentID(documentID);
        const first_use_date = location.state?.first_use_date;
        const as_of_date = location.state?.as_of_date;
        const target_audience = location.state?.target_audience;
        const content_update_freq = location.state?.content_update_freq;
        const product_mention = location.state?.product_mention;
        const document_type = location.state?.document_type;
        setFormData({
          ...formData,
          project_id: projectID,
          first_use_date: first_use_date,
          as_of_date: as_of_date,
          target_audience: target_audience,
          content_update_freq: content_update_freq,
          product_mention: product_mention,
          document_type: document_type,
        });
      }
    }
  }, [location.state]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="flex h-screen bg-gray-100 py-6 gap-6 relative">
      <style>
        {`
        .rpv-thumbnail__item {
          width: 140px !important;
          height: auto;
        }
        .rpv-thumbnail__image {
          width: 100% !important;
          height: auto !important;
        }
        *::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        *::-webkit-scrollbar-thumb {
          background: #cbd5e0;
          border-radius: 3px;
        }
        *::-webkit-scrollbar-thumb:hover {
          background: #a0aec0;
        }
        *::-webkit-scrollbar-button {
          display: none;
        }
      `}
      </style>

      {/* LEFT SECTION */}
      {(!showFormFullScreen || !isMobile) && (
        <div
          className={`bg-white rounded-lg flex flex-col overflow-hidden ${
            isMobile ? "w-full" : "w-[70%]"
          }`}
          style={{ minHeight: "100%" }}
        >
          {!file ? (
            <div className="flex-1 flex items-center justify-center p-10">
              <div className="border border-dashed lg:w-full lg:h-full sm:w-[80%] sm:h-[45%] border-gray-400 bg-gray-200 rounded-lg flex flex-col items-center p-10">
                <img
                  src="/files.svg"
                  alt="File Icon"
                  className="w-xl h-16 mt-12"
                />
                <div className="mt-auto  flex flex-col items-center">
                  <p className="text-sm text-gray-500">Max file size 16mb</p>
                  <p className="text-sm text-gray-500 mb-6">
                    Supported formats: PDF, DOCX, PPT
                  </p>
                  <label className="px-4 py-2 bg-gray-800 text-white rounded flex items-center cursor-pointer sm:mt-12">
                    Upload file
                    <img
                      src="/Upload.svg"
                      alt="Upload Icon"
                      className="w-5 h-5 ml-2"
                    />
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleFileChange}
                      accept=".pdf"
                    />
                  </label>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="p-6 pb-4 border-b border-gray-200 flex justify-between items-center">
                <button
                  onClick={() => navigate(-1)}
                  className="flex items-center afacad-subheading1"
                >
                  <div className="w-8 h-8 flex items-center  justify-center border border-[#EBEBEB] rounded mr-3">
                    <FaArrowLeft className="text-gray-700" />
                  </div>
                  Project setup
                </button>
              </div>

              <div className="flex flex-1 overflow-hidden relative">
                {file.type === "application/pdf" && (
                  <div className="w-[25%] bg-gray-50 border-r border-gray-200 overflow-y-auto flex-shrink-0">
                    <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
                      <div className="p-2 h-full bg-gray-100">
                        <Thumbnails />
                      </div>
                    </Worker>
                  </div>
                )}

                <div className="flex-1 flex flex-col justify-between relative">
                  {file.type === "application/pdf" ? (
                    <>
                      <div className="flex-1 overflow-auto">
                        <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
                          {filePreviewUrl && (
                            <Viewer
                              fileUrl={filePreviewUrl}
                              plugins={[thumbnailPluginInstance]}
                            />
                          )}
                        </Worker>
                      </div>
                      {!isMobile && (
                        <div className="p-4 flex justify-end border-t border-gray-200 ">
                          <label className="px-4 py-2 bg-[#373A45] text-white rounded-lg flex items-center cursor-pointer dm-caption1 hover:bg-[#2a2d35] transition-colors">
                            Upload a different document
                            <img
                              src="/Upload.svg"
                              alt="Upload Icon"
                              className="w-4 h-4 ml-2"
                            />
                            <input
                              type="file"
                              className="hidden"
                              onChange={handleUploadDifferentDocument}
                              accept=".pdf"
                            />
                          </label>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="p-6">
                      <p>Preview not supported for this file type.</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* RIGHT SECTION (FORM) */}
      {(showFormFullScreen || !isMobile) && (
        <div
          className={`bg-white rounded-lg flex flex-col overflow-hidden ${
            isMobile ? "w-full" : "w-[30%]"
          }`}
          style={{ minHeight: "100%" }}
        >
          {isMobile && (
            <div className="p-4  flex justify-between items-center">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center afacad-subheading1"
              >
                <div className="w-8 h-8 flex items-center justify-center border border-[#EBEBEB] rounded mr-3">
                  <FaArrowLeft className="text-gray-700" />
                </div>
                Project setup
              </button>
            </div>
          )}
          <div className="flex-1 overflow-y-auto">
            <CreateProjectSidebar
              formData={formData}
              setFormData={setFormData}
              projectID={currentProjectID}
              file={file}
              setFile={setFile}
            />
          </div>
          <div className="relative">
            {/* Buttons */}
            <div className="p-3 border-t bg-[#D6F0E7] border-gray-200 flex gap-4 justify-end">
              <button
                onClick={handleSaveDraft}
                className="w-1/2 px-4 py-1.5 border rounded-md text-gray-800 bg-white flex items-center justify-center gap-2 dm-caption1"
                disabled={isCreatingDocument || isCreatingDocumentVersion}
              >
                {isDraft &&
                (isCreatingDocument || isCreatingDocumentVersion) ? (
                  <Spinner size="sm" className="bg-black" />
                ) : (
                  <>
                    Save as draft
                    <History size={16} />
                  </>
                )}
              </button>

              <button
                onClick={handleComplianceCheck}
                className="w-1/2 px-4 py-1.5 text-white rounded-md flex items-center dm-caption1 justify-center gap-2"
                style={{
                  background:
                    "linear-gradient(104.37deg, #06B1ED -69.65%, #04C282 128.11%)",
                }}
                disabled={isCreatingDocument || isCreatingDocumentVersion}
              >
                PO2 Compliance Check
                <img src="/star.svg" alt="Star Icon" className="w-5 h-5" />
              </button>
            </div>

            {/* Overlay */}
            {!isDraft && (isCreatingDocument || isCreatingDocumentVersion) && (
              <div className="fixed inset-0 z-50 flex flex-col items-center justify-center backdrop-brightness-50">
                <img
                  src={`${gifImage}?${new Date().getTime()}`}
                  alt="Confirmation"
                  className="w-56 h-56 mb-0"
                />
                <p className="text-center text-white font-medium">
                  Please wait while we analyse your document
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom buttons for mobile */}
      {isMobile && file && !showFormFullScreen && (
        <div className="fixed bottom-0 left-0 right-0 bg-white z-50 border-t border-gray-200">
          <div className="flex justify-end gap-4 px-6 py-4  max-w-screen-xl mx-auto">
            <label className="px-4 py-2 h-11 bg-[#373A45] text-white rounded-lg flex items-center cursor-pointer dm-caption1 hover:bg-[#2a2d35] transition-colors">
              Upload a different document
              {/* <img src="/Upload.svg" alt="Upload Icon" className="w-4 h-4 ml-2" /> */}
              <input
                type="file"
                className="hidden"
                onChange={handleUploadDifferentDocument}
                accept=".pdf"
              />
            </label>
            <button
              onClick={handleContinueClick}
              className="h-11 px-4 py-2 border border-[#B4B7BF] text-[#313131] dm-caption1 rounded-lg flex items-center gap-2"
            >
              Continue
              <SlArrowRight />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateProject;
