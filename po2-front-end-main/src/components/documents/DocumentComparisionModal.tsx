import { getAllVersionsByDocumentId } from "@/lib/services/document.service";
import {
  getAllProject,
  getDocumentVersionComparision,
  getProjectDocuments,
} from "@/lib/services/project.service";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import Modal from "../common/Modal";
import ProjectCard from "../projects/ProjectCard";
import DocumentVersionCard from "./DocumentVersionCard";
import type { StatusStyles } from "@/data/common";
import { Spinner } from "../ui/spinner";

type Props = {
  open: boolean;
  onClose: () => void;
  currentStep?: number;
  initialProjectId?: string | null;
  initialDocumentId?: string | null;
};

// Step icon components
const StepIcon = ({ step }: { step: number; active?: boolean }) => {
  if (step === 1) {
    return (
      <div className="flex items-center justify-center w-10 h-10 rounded-md bg-blue-500 text-white">
        <Check className="w-6 h-6" />
      </div>
    );
  } else if (step === 2) {
    return (
      <div className="flex items-center justify-center w-10 h-10 rounded-md border-2 border-yellow-400 text-yellow-500">
        <div className="w-4 h-4 rounded-sm bg-yellow-400" />
      </div>
    );
  } else if (step === 3) {
    return (
      <div className="flex flex-col space-y-1">
        <div className="w-8 h-2 rounded-full bg-purple-400" />
        <div className="w-6 h-2 rounded-full bg-purple-300" />
        <div className="w-4 h-2 rounded-full bg-purple-200" />
      </div>
    );
  }
  return null;
};

const StepItem = ({
  step,
  title,
  description,
  icon,
}: {
  step: number;
  title: string;
  description: string;
  icon: React.ReactNode;
}) => {
  return (
    <div className="flex items-start p-6 bg-gray-50 rounded-lg mb-4">
      <div className="mr-6">{icon}</div>
      <div className="flex-1">
        <h3 className="text-lg font-medium mb-2">{`${step}. ${title}`}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
    </div>
  );
};

const DocumentComparisionModal = ({
  open,
  onClose,
  currentStep = 1,
  initialProjectId = null,
  initialDocumentId = null,
}: Props) => {
  console.log(currentStep);
  const [step, setStep] = useState(currentStep);
  const navigate = useNavigate();

  const [projectId, setProjectID] = useState<string | null>(initialProjectId);
  const [documentId, setDocumentID] = useState<string | null>(
    initialDocumentId
  );

  // Separate state for each section
  const [selectedLatestVersionId, setSelectedLatestVersionId] = useState<
    string | null
  >(null);
  const [selectedCompareVersionId, setSelectedCompareVersionId] = useState<
    string | null
  >(null);

  const { data: ProjectsData } = useQuery({
    queryKey: ["projects", "all", ""],
    queryFn: () =>
      getAllProject({
        status: "",
        assigned_to_me: null,
        unassigned: null,
        search: "",
        sort_by: "",
        document_type: null,
        created_on: null,
        target_audience: null,
        product_mention: null,
        isReleased: null,
      }),
  });

  const { data: DocumentsData } = useQuery({
    queryKey: ["projects", projectId, "documents", "", ""],
    queryFn: () =>
      getProjectDocuments({
        projectID: projectId!,
        status: null,
        search: null,
        sort_by: null,
        document_type: null,
        target_audience: null,
        product_mention: null,
        as_of_date: "",
        content_update_freq: null,
        assigned_to: null,
        documentStatus: null,
        first_use_date: null,
      }),
    enabled: !!projectId,
  });

  const { data: VersionsData } = useQuery({
    queryKey: [
      "projects",
      projectId,
      "document",
      documentId,
      "versions",
      "",
      "",
    ],
    queryFn: () =>
      getAllVersionsByDocumentId({
        document_id: documentId!,
        search: "",
        sort_by: "",
      }),
    enabled: !!projectId && !!documentId,
  });

  const { mutate: CreateVersionComparision, isPending } = useMutation({
    mutationKey: ["projects", projectId, "document", documentId, "compare"],
    mutationFn: getDocumentVersionComparision,
    onSuccess: (data) => {
      navigate(
        `/projects/${projectId}/document/${documentId}/compare/${data.comparison_id}`
      );
      onClose();
    },
  });

  const handleNextStep = async () => {
    if (step <= 3) {
      setStep(step + 1);
    } else {
      // Step 4 - Use selected versions for comparison
      if (
        VersionsData?.versions &&
        VersionsData.versions.length >= 2 &&
        selectedLatestVersionId &&
        selectedCompareVersionId
      ) {
        toast.success("Please wait while we analyse the documents", {
          style: {
            borderBottom: "4px solid #22c55e",
          },
        });
        await CreateVersionComparision({
          version_id_1: selectedLatestVersionId, // Selected latest version
          version_id_2: selectedCompareVersionId, // Selected comparison version
        });
      }
    }
  };

  useEffect(() => {
    if (step == 4) {
      if (VersionsData)
        setSelectedLatestVersionId(VersionsData.versions[0]._id);
    }
  }, [step, VersionsData]);

  return (
    <Modal
      isOpen={open}
      setIsOpen={onClose}
      title={
        step === 1 ? (
          "Document Comparison"
        ) : step === 2 ? (
          <div className="flex flex-row items-center gap-x-2">
            <ArrowLeft
              onClick={() => {
                setStep(1);
                setProjectID(null); // Reset selection when going back
              }}
            />{" "}
            <span className="text-[#373A45] text-[16px] font-[500]">
              Choose a project
            </span>
          </div>
        ) : step === 3 ? (
          <div className="flex flex-row items-center gap-x-2">
            <ArrowLeft
              onClick={() => {
                setStep(2);
                setDocumentID(null); // Reset selection when going back
              }}
            />{" "}
            <span className="text-[#373A45] text-[16px] font-[500]">
              {ProjectsData?.find((project) => project._id == projectId)
                ?.name || "Project"}
            </span>
          </div>
        ) : (
          <div className="flex flex-row items-center gap-x-2">
            <ArrowLeft
              onClick={() => {
                setStep(3);
                // Reset both version selections when going back
                setSelectedLatestVersionId(null);
                setSelectedCompareVersionId(null);
              }}
            />{" "}
            <span className="text-[#373A45] text-[16px] font-[500]">
              {DocumentsData?.name || "Document"}
            </span>
          </div>
        )
      }
      width="min-w-[50vw]"
      height="min-h-[60vh]"
      seperatorVisible
    >
      {step === 1 && (
        <>
          <StepItem
            step={1}
            title="Select a project"
            description="Choose the project that contains the document you'd like to compare."
            icon={<StepIcon step={1} active={true} />}
          />

          <StepItem
            step={2}
            title="Choose a version to compare"
            description="You'll be comparing against the latest version by default. Select an older version from the list to compare it with."
            icon={<StepIcon step={2} />}
          />

          <StepItem
            step={3}
            title="Review the comparison"
            description="See the differences highlighted between the selected version and the latest document."
            icon={<StepIcon step={3} />}
          />

          <div className="flex justify-center mt-6">
            <button
              className="bg-teal-500 hover:bg-teal-600 text-white py-3 px-6 rounded-md flex items-center justify-center"
              onClick={handleNextStep}
            >
              Get started
              <ChevronRight className="ml-2 h-5 w-5" />
            </button>
          </div>
        </>
      )}
      {step == 2 && (
        <>
          <div className="max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            <div className="grid grid-cols-3 gap-5">
              {ProjectsData &&
                ProjectsData?.map((project) => (
                  <div
                    key={project._id}
                    className={`
                      ${
                        projectId === project._id
                          ? "relative p-[1px] bg-gradient-to-r from-[#06B1ED] to-[#04C282] rounded-lg"
                          : ""
                      }
                    `}
                  >
                    <div
                      className={
                        projectId === project._id ? "bg-white rounded-lg" : ""
                      }
                    >
                      <ProjectCard
                        title={project.name}
                        no_of_files={project.no_of_documents}
                        tags={[]}
                        onClick={() => {
                          setProjectID(project._id);
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
          <div className="flex flex-1 justify-end items-end">
            <button
              className={`
                py-3 px-6 rounded-md flex items-center justify-center transition-colors
                ${
                  projectId
                    ? "bg-teal-500 hover:bg-teal-600 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }
              `}
              onClick={handleNextStep}
              disabled={!projectId}
            >
              View documents
              <ChevronRight className="ml-2 h-5 w-5" />
            </button>
          </div>
        </>
      )}
      {step == 3 && (
        <>
          <div className="max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
            <div className="grid grid-cols-3 gap-5">
              {DocumentsData?.documents?.map((document) => (
                <div
                  key={document._id}
                  className={`
                    ${
                      documentId === document._id
                        ? "relative p-[1px] bg-gradient-to-r from-[#06B1ED] to-[#04C282] rounded-lg"
                        : ""
                    }
                  `}
                >
                  <div
                    className={
                      documentId === document._id ? "bg-white rounded-lg" : ""
                    }
                  >
                    <ProjectCard
                      title={document.document_name || ""}
                      tags={[document.target_audience]}
                      no_of_files={document.no_of_versions}
                      onClick={() => {
                        if (document.no_of_versions < 2) {
                          toast.error("Not enough versions to compare.", {
                            style: {
                              borderBottom: "4px solid #ef4444", // red bottom border for error
                            },
                          });
                          return;
                        }
                        setDocumentID(document._id);
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-1 justify-end items-end">
            <button
              className={`
                py-3 px-6 rounded-md flex items-center justify-center transition-colors
                ${
                  documentId
                    ? "bg-teal-500 hover:bg-teal-600 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }
              `}
              onClick={handleNextStep}
              disabled={!documentId}
            >
              View files
              <ChevronRight className="ml-2 h-5 w-5" />
            </button>
          </div>
        </>
      )}
      {step == 4 && (
        <>
          <div className="max-h-[400px] overflow-hidden">
            <div className="flex flex-row items-start w-full gap-x-2 h-[380px]">
              <div className="w-[35%] flex flex-col h-full">
                <h2 className="text-xs font-afacad mb-2 flex-shrink-0">
                  This is the latest version.
                </h2>
                <div className="overflow-y-auto flex-1 pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                  {VersionsData?.versions[0]?._id && (
                    <DocumentVersionCard
                      key={VersionsData.versions[0]._id}
                      title={VersionsData?.document_name || ""}
                      projectID={VersionsData?.project_id || ""}
                      documentID={VersionsData?._id || ""}
                      versionID={VersionsData.versions[0]._id}
                      role="reviewer"
                      status={VersionsData?.status as keyof typeof StatusStyles}
                      date={null}
                      mode="selection"
                      onClick={(versionID) => {
                        setSelectedLatestVersionId(versionID);
                      }}
                      isSelected={true}
                    />
                  )}
                </div>
              </div>
              <div className="w-[0.3px] mx-3 border border-[#EDEEF1] h-full bg-[#373A45]" />
              <div className="w-[60%] flex flex-col h-full">
                <h2 className="text-xs font-afacad mb-2 flex-shrink-0">
                  Please choose a version to compare it with the latest file.
                </h2>
                <div className="overflow-y-auto flex-1 pr-2  scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                  <div className="grid grid-cols-2 gap-5">
                    {VersionsData &&
                      [...VersionsData.versions]
                        ?.splice(1)
                        ?.map((version, index) => (
                          <div
                            key={index}
                            className={`
                              ${
                                selectedCompareVersionId === version._id
                                  ? "relative p-[1px] bg-gradient-to-r from-[#06B1ED] to-[#04C282] rounded-2xl"
                                  : ""
                              }
                            `}
                          >
                            <div
                              className={
                                selectedCompareVersionId === version._id
                                  ? "bg-white rounded-2xl"
                                  : ""
                              }
                            >
                              <DocumentVersionCard
                                title={version.filename}
                                projectID={version.project_id}
                                documentID={version.document_id}
                                versionID={version._id}
                                role={"reviewer"}
                                status={
                                  VersionsData?.status as keyof typeof StatusStyles
                                }
                                date={null}
                                mode="selection"
                                onClick={(versionID) => {
                                  setSelectedCompareVersionId(versionID);
                                }}
                                isSelected={
                                  selectedCompareVersionId === version._id
                                }
                              />
                            </div>
                          </div>
                        ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end mt-12">
            <button
              className={`
                py-2 px-6 rounded-md flex items-center justify-center transition-colors
                ${
                  selectedLatestVersionId && selectedCompareVersionId
                    ? "bg-teal-500 hover:bg-teal-600 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }
              `}
              onClick={handleNextStep}
              disabled={!selectedLatestVersionId || !selectedCompareVersionId}
            >
              {isPending ? (
                <Spinner size="sm" className="bg-white" />
              ) : (
                <>
                  Start comparison
                  <ChevronRight className="ml-2 h-5 w-5" />
                </>
              )}
            </button>
          </div>
        </>
      )}
    </Modal>
  );
};

export default DocumentComparisionModal;
