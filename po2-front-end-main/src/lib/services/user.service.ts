import { GET } from "../adapter/requests";
import { Endpoints } from "../helper/endpoints";

interface GetUserResponse {
  _id: string;
  client_id: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  image: string;
  dob: Date;
  roles: string[];
  created_at: string;
  updated_at: string;
  last_login_at: string;
}
export const getUser = async (): Promise<GetUserResponse> => {
  try {
    const response = await GET<GetUserResponse>(Endpoints.user.get);
    return response;
  } catch (error) {
    console.error("Error fetching user data:", error);
    throw error;
  }
};

interface GetClientPayload {
  email: string;
}
interface GetClientResponse {
  _id: string;
  client_id: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  image: string;
  dob: Date;
  roles: string[];
  created_at: string;
  updated_at: string;
  last_login_at: string;
}
export const getClient = async (
  payload: GetClientPayload
): Promise<GetClientResponse> => {
  try {
    const response = await GET<GetClientResponse>(
      Endpoints.user.getClient + `?email=${payload.email}`
    );
    return response;
  } catch (error) {
    console.error("Error fetching user data:", error);
    throw error;
  }
};

interface GetReviewersResponse {
  reviewers: GetUserResponse[];
}
export const getReviewers = async (): Promise<GetReviewersResponse> => {
  try {
    const response = await GET<GetReviewersResponse>(
      Endpoints.user.getReviewers
    );
    return response;
  } catch (error) {
    console.error("Error fetching reviewers data:", error);
    throw error;
  }
};

interface GetUserStatsPayload {
  role: string;
}
interface GetUserStatsResponse {
  no_of_projects?: number;
  document_in_review?: number;
  document_approved?: number;
  document_need_action_plan?: number;
  documents: {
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
  }[];
  projects?: {
    _id: string;
    client_id: string;
    owner_id: string;
    name: string;
    is_draft: boolean;
    created_at: string;
    updated_at: string;
  }[];
  document_in_compliance_review?: number;
  document_in_regulatory_review?: number;
  no_of_unassigned_projects?: number;
  need_regulatory_filing?: number;
  document_not_approved?: string;
  assigned_documents: {
    _id: string;
    client_id: string;
    owner_id: string;
    name: string;
    is_draft: boolean;
    created_at: string;
    updated_at: string;
    no_of_documents: number;
  }[];
  unassigned_documents: {
    _id: string;
    client_id: string;
    owner_id: string;
    name: string;
    is_draft: boolean;
    created_at: string;
    updated_at: string;
    no_of_documents: number;
  }[];
}
export const getUserStats = async (
  payload: GetUserStatsPayload
): Promise<GetUserStatsResponse> => {
  try {
    const url = Endpoints.user.getStats(payload.role);
    const response = await GET<GetUserStatsResponse>(url);
    return response;
  } catch (error) {
    console.error("Error fetching reviewers data:", error);
    throw error;
  }
};

interface GetUserbyIDPayload {
  userID: string;
}
export const getUserDocumentbyID = async (
  payload: GetUserbyIDPayload
): Promise<GetUserResponse> => {
  try {
    const url = Endpoints.user.getUserbyID(payload.userID);
    const response = await GET<GetUserResponse>(url);
    return response;
  } catch (error) {
    console.error("Error fetching reviewers data:", error);
    throw error;
  }
};
