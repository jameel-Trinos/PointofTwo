import { DELETE, GET, POST } from "../adapter/requests";
import { Endpoints } from "../helper/endpoints";

interface GetAllDocumentVersionsByDocumentIdPayload {
  document_id: string;
  search: string;
  sort_by: string;
}
interface GetAllDocumentVersionsByDocumentIdResponse {
  _id: string;
  client_id: string;
  owner_id: string;
  project_id: string;
  document_name: string;
  document_type: string;
  first_use_date: string;
  as_of_date: string;
  content_update_freq: string;
  target_audience: string;
  product_mention: string[];
  assigned_reviewers?: string[];
  status: string;
  created_at: string;
  updated_at: string;
  versions: {
    _id: string;
    document_id: string;
    project_id: string;
    client_id: string;
    owner_id: string;
    filename: string;
    gcp_path: string;
    uploaded_by_id: string;
    uploaded_at: string;
    file_size: number;
    status: string;
    is_latest?: boolean;
  }[];
}
export const getAllVersionsByDocumentId = async (
  payload: GetAllDocumentVersionsByDocumentIdPayload
): Promise<GetAllDocumentVersionsByDocumentIdResponse> => {
  try {
    let url =
      Endpoints.documents.getAllVersionsByDocumentId(payload.document_id) + "?";
    if (payload.search && payload.search !== "") {
      url += `search=${payload.search}` + "&";
    }
    if (payload.sort_by && payload.sort_by !== "") {
      url += `sort_by=${payload.sort_by}` + "&";
    }
    const response = await GET<GetAllDocumentVersionsByDocumentIdResponse>(
      url,
      payload
    );
    return response;
  } catch (error: any) {
    console.error(
      "Error getting all document versions by ID:",
      error.message || error
    );
    throw error;
  }
};

interface CreateVersionsByDocumentIdPayload {
  project_id: string;
  project_name: string;
  document_name: string;
  document_id: string;
  is_draft: boolean;
  file: File;
}
interface CreateVersionsByDocumentIdResoponse {
  message: string;
}
export const createVersionsByDocumentId = async (
  payload: CreateVersionsByDocumentIdPayload
): Promise<CreateVersionsByDocumentIdResoponse> => {
  try {
    const formData = new FormData();
    formData.append("project_id", payload.project_id);
    formData.append("project_name", payload.project_name);
    formData.append("document_id", payload.document_id);
    formData.append("document_name", payload.document_name);
    formData.append("is_draft", String(payload.is_draft));
    formData.append("file", payload.file);

    const url = Endpoints.documents.createVersionsByDocumentId(
      payload.document_id
    );
    const response = await POST<CreateVersionsByDocumentIdResoponse>(
      url,
      payload,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response;
  } catch (error: any) {
    console.error(
      "Error getting document compliance check by ID:",
      error.message || error
    );
    throw error;
  }
};

interface CreateDocumentCommentByDocumentIdPayload {
  version_id: string;
  commenter_id: string;
  commenter_name: string;
  comment: string;
  page_number: number;
  selection_region: {
    left: number;
    top: number;
    width: number;
    height: number;
    page_index: number;
    selected_text: string;
  };
}
export const createCommentByDocumentId = async (
  payload: CreateDocumentCommentByDocumentIdPayload
) => {
  try {
    const url = Endpoints.documents.createCommentByDocumentId(
      payload.version_id
    );
    const response = await POST(url, payload);
    return response;
  } catch (error: any) {
    console.error(
      "Error creating document comment by ID:",
      error.message || error
    );
    throw error;
  }
};

interface GetAllDocumentCommentsByDocumentIdPayload {
  version_id: string;
  sort_by: string;
}
interface GetAllDocumentCommentsByDocumentIdResponse {
  _id: string;
  version_id: string;
  commenter_id: string;
  commenter_name: string;
  comment: string;
  page_number: number;
  is_resolved: boolean;
  replies: {
    replier_id: string;
    replier_name: string;
    reply: string;
    created_at: string;
  }[];
  selection_region: {
    left: number;
    top: number;
    width: number;
    height: number;
    page_index: number;
    selected_text: string;
  };
  created_at: string;
}
export const getAllCommentsByDocumentId = async (
  payload: GetAllDocumentCommentsByDocumentIdPayload
): Promise<GetAllDocumentCommentsByDocumentIdResponse[]> => {
  try {
    let url =
      Endpoints.documents.getAllCommentsByDocumentId(payload.version_id) + "?";
    if (payload.sort_by && payload.sort_by !== "") {
      url += `sort_by=${payload.sort_by}` + "&";
    }
    const response = await GET<GetAllDocumentCommentsByDocumentIdResponse[]>(
      url
    );
    return response;
  } catch (error: any) {
    console.error(
      "Error getting all document comments by ID:",
      error.message || error
    );
    throw error;
  }
};

interface ReleaseDocumentByDocumentIdPayload {
  documentID: string;
}
export const relaseDocumentByDocumentId = async (
  payload: ReleaseDocumentByDocumentIdPayload
) => {
  try {
    const url = Endpoints.documents.relaseDocumentByDocumentId(
      payload.documentID
    );
    const response = await GET(url);
    return response;
  } catch (error: any) {
    console.error("Error releasing document by ID:", error.message || error);
    throw error;
  }
};

interface MakeDocumentMineByDocumentIdPayload {
  documentID: string;
}
export const makeDocumentMineByDocumentId = async (
  payload: MakeDocumentMineByDocumentIdPayload
) => {
  try {
    const url = Endpoints.documents.makeDocumentMineByDocumentId(
      payload.documentID
    );
    const response = await GET(url);
    return response;
  } catch (error: any) {
    console.error("Error releasing document by ID:", error.message || error);
    throw error;
  }
};

interface AuditHistorybyIDPayload {
  documentID: string;
}
interface AuditHistorybyIDResponse {
  audits: {
    _id: string;
    document_id: string;
    version_name: string;
    status: string;
    created_at: string;
    role: string;
    by_user_name: string;
  }[];
}
export const auditHistorybyID = async (
  payload: AuditHistorybyIDPayload
): Promise<AuditHistorybyIDResponse> => {
  try {
    const url = Endpoints.documents.auditHistorybyID(payload.documentID);
    const response = await GET<AuditHistorybyIDResponse>(url);
    return response;
  } catch (error: any) {
    console.error("Error releasing document by ID:", error.message || error);
    throw error;
  }
};

interface MarkCommentasDonePayload {
  commentID: string;
}
export const markCommentasDoneByCommentId = async (
  payload: MarkCommentasDonePayload
) => {
  try {
    const url = Endpoints.documents.markCommentasDoneByCommentId(
      payload.commentID
    );
    const response = await GET(url);
    return response;
  } catch (error: any) {
    console.error("Error releasing document by ID:", error.message || error);
    throw error;
  }
};

interface ReplyCommentasDonePayload {
  commentID: string;
  replier_id: string;
  replier_name: string;
  reply: string;
}
export const replyCommentasDoneByCommentId = async (
  payload: ReplyCommentasDonePayload
) => {
  try {
    const url = Endpoints.documents.replyCommentasDoneByCommentId(
      payload.commentID
    );
    const response = await POST(url, {
      replier_id: payload.replier_id,
      replier_name: payload.replier_name,
      reply: payload.reply,
    });
    return response;
  } catch (error: any) {
    console.error("Error releasing document by ID:", error.message || error);
    throw error;
  }
};

interface GetDocumentComplianceResultByDocumentIdPayload {
  version_id: string;
}
interface GetDocumentComplianceResultByDocumentIdResponse {
  document_name: string;
  version: {
    _id: string;
    document_id: string;
    project_id: string;
    client_id: string;
    owner_id: string;
    filename: string;
    gcp_path: string;
    uploaded_by_id: string;
    uploaded_at: string;
    file_size: number;
    status: string;
    is_latest: string;
  };
  sections: {
    id: string;
    section_title: string;
    page_number: string;
    observations: string;
    rule_citation: string;
    recommendations: string;
    category: string;
    isAccepted: boolean;
    isRejected: boolean;
    rejectionReason: string | null;
  }[];
  typo_analysis: {
    id: string;
    page: string;
    context: string;
    recommendation: string;
    isAccepted: boolean;
    isRejected: boolean;
    rejectionReason: string | null;
  }[];
  disclosure_analysis: {
    id: string;
    expected_disclosure: string;
    matched_text: string;
    pages: string;
    match_score: number;
    status: string;
    isAccepted: boolean;
    isRejected: boolean;
    rejectionReason: string | null;
  }[];
  no_of_recommendations: number;
  no_of_accepted_recommendations: number;
}
export const getDocumentComplianceResultByDocumentId = async (
  payload: GetDocumentComplianceResultByDocumentIdPayload
): Promise<GetDocumentComplianceResultByDocumentIdResponse> => {
  try {
    const url =
      Endpoints.documents.getDocumentComplianceResultByDocumentVersionId(
        payload.version_id
      );
    const response = await GET<GetDocumentComplianceResultByDocumentIdResponse>(
      url
    );
    return response;
  } catch (error: any) {
    console.error(
      "Error getting document compliance result by ID:",
      error.message || error
    );
    throw error;
  }
};

interface GetDocumentVersionByVersionIdPayload {
  version_id: string;
}
interface GetDocumentVersionByVersionIdResponse {
  _id: string;
  document_id: string;
  project_id: string;
  client_id: string;
  owner_id: string;
  filename: string;
  gcp_path: string;
  uploaded_by_id: string;
  uploaded_at: string;
  file_size: number;
  status: string;
  is_latest?: boolean;
  owner_comment?: string;
  reviewer_comment?: string;
  project: {
    _id: string;
    client_id: string;
    owner_id: string;
    name: string;
    is_draft: boolean;
    created_at: string;
    updated_at: string;
  };
  document: {
    _id: string;
    project_id: string;
    client_id: string;
    owner_id: string;
    document_name: string;
    document_type: string;
    first_use_date: string;
    as_of_date: string;
    target_audience: string;
    content_update_freq: string;
    product_mention: string[];
    status: string;
    created_at: string;
    updated_at: string;
    assigned_reviewers: string[];
  };
}
export const getDocumentVersionByVersionId = async (
  payload: GetDocumentVersionByVersionIdPayload
): Promise<GetDocumentVersionByVersionIdResponse> => {
  try {
    const url = Endpoints.documents.getVersionByVersionId(payload.version_id);
    const response = await GET<GetDocumentVersionByVersionIdResponse>(url);
    return response;
  } catch (error: any) {
    console.error(
      "Error getting document comparisons status by ID:",
      error.message || error
    );
    throw error;
  }
};

interface GetDocumentComparisionsStatusByDocumentIdPayload {
  version_id: string;
}
interface GetDocumentComparisionsStatusByDocumentIdResponse {
  version_id: string;
  status: string;
}
export const getDocumentComparisionsStatusByDocumentId = async (
  payload: GetDocumentComparisionsStatusByDocumentIdPayload
): Promise<GetDocumentComparisionsStatusByDocumentIdResponse> => {
  try {
    const url =
      Endpoints.documents.getDocumentComparisionsStatusByDocumentVersionId(
        payload.version_id
      );
    const response =
      await GET<GetDocumentComparisionsStatusByDocumentIdResponse>(url);
    return response;
  } catch (error: any) {
    console.error(
      "Error getting document comparisons status by ID:",
      error.message || error
    );
    throw error;
  }
};

interface AcceptRejectDocumentComplianceCheckByDocumentIdPayload {
  version_id: string;
  suggestion_id: string; // Optional, can be null if not applicable
  isAccepted: boolean;
  isRejected: boolean;
  rejectionReason?: string | null;
}
export const acceptDocumentComplianceCheckByDocumentId = async (
  payload: AcceptRejectDocumentComplianceCheckByDocumentIdPayload
) => {
  try {
    const url =
      Endpoints.documents.accept_regectDocumentComplianceCheckByDocumentId(
        payload.version_id
      );
    const response = await POST(url, [
      {
        id: payload.suggestion_id,
        isAccepted: payload.isAccepted,
        isRejected: payload.isRejected,
        rejectionReason: payload.rejectionReason || null,
      },
    ]);
    return response;
  } catch (error: any) {
    console.error(
      "Error accepting document compliance check by ID:",
      error.message || error
    );
    throw error;
  }
};

interface AssignForReviewPayload {
  document_id: string;
  reviewer_id: string; // ID of the user to assign for review
  comment: string; // Optional comments for the reviewer
}
interface AssignForReviewResponse {
  success: boolean;
  message: string;
}
export const assignForReview = async (
  payload: AssignForReviewPayload
): Promise<AssignForReviewResponse> => {
  try {
    const response = await POST<AssignForReviewResponse>(
      Endpoints.documents.assignForReview,
      payload
    );
    return response;
  } catch (error: any) {
    console.error(
      "Error assigning document for review: ",
      error.message || error
    );
    throw error;
  }
};

interface ReRunAICompliancePayload {
  document_id: string;
  version_id: string;
}
export const reRunAICompliance = async (payload: ReRunAICompliancePayload) => {
  try {
    const response = await POST(Endpoints.documents.reRunAICompliance, payload);
    return response;
  } catch (error: any) {
    console.error(
      "Error assigning document for review:",
      error.message || error
    );
    throw error;
  }
};

interface DeleteDocumentbyIDPayload {
  documentID: string;
}
export const deleteDocumentbyID = async (
  payload: DeleteDocumentbyIDPayload
) => {
  const url = Endpoints.documents.deleteById(payload.documentID);
  try {
    const response = await DELETE(url);
    return response;
  } catch (error) {
    console.error("Error fetching project by ID:", error);
    throw error;
  }
};

interface TellMeWhyPayload {
  versionID: string;
  sectionID: string;
}
interface TellMeWhyResponse {
  summary: string;
}
export const tellMeWhy = async (
  payload: TellMeWhyPayload
): Promise<TellMeWhyResponse> => {
  const url = Endpoints.documents.tellMeWhy(
    payload.versionID,
    payload.sectionID
  );
  try {
    const response = await POST<TellMeWhyResponse>(url);
    return response;
  } catch (error) {
    console.error("Error fetching project by ID:", error);
    throw error;
  }
};

interface SendFileToOwnerPayload {
  documentID: string;
  approve: boolean;
  comment: string; // Optional comments for the reviewer
}
export const sendFileToOwner = async (payload: SendFileToOwnerPayload) => {
  const url =
    Endpoints.documents.sendDocumentToOwner(payload.documentID) +
    `?approved=${payload.approve}&comment=${payload.comment}`;
  try {
    const response = await GET(url);
    return response;
  } catch (error) {
    console.error("Error fetching project by ID:", error);
    throw error;
  }
};

interface DownloadReportrPayload {
  versionID: string;
}
interface DownloadReportResponse {
  version_id: string;
  report_url: string;
}
export const downloadDocumentReport = async (
  payload: DownloadReportrPayload
): Promise<DownloadReportResponse> => {
  const url = Endpoints.documents.downloadDocumentReport(payload.versionID);
  try {
    const response = await GET<DownloadReportResponse>(url);
    return response;
  } catch (error) {
    console.error("Error fetching project by ID:", error);
    throw error;
  }
};
