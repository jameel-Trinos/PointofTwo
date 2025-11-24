import { DELETE, GET, POST } from "../adapter/requests";
import { Endpoints } from "../helper/endpoints";

interface CreateProjectPayload {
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
  is_draft: boolean;
  file: File;
}
interface CreateProjectResponse {
  _id: string;
  project_id: string;
  client_id: string;
  owner_id: string;
  document_name: string;
  document_type: string;
  first_use_date: string;
  as_of_date: string;
  content_update_freq: string;
  target_audience: string;
  product_mention: string[];
  status: string;
  created_at: string;
  updated_at: string;
  version_id: string;
}
export const createProject = async (
  payload: CreateProjectPayload
): Promise<CreateProjectResponse> => {
  try {
    const formData = new FormData();
    formData.append("project_id", payload.project_id);
    formData.append("project_name", payload.project_name);
    formData.append("is_new_project", String(payload.is_new_project));
    formData.append("document_type", payload.document_type);
    formData.append("document_name", payload.document_name);
    formData.append("first_use_date", payload.first_use_date);
    formData.append("as_of_date", payload.as_of_date);
    formData.append("content_update_freq", payload.content_update_freq);
    formData.append("target_audience", payload.target_audience);
    formData.append("product_mention", JSON.stringify(payload.product_mention));
    formData.append("is_draft", String(payload.is_draft));
    formData.append("file", payload.file);
    const response = await POST<CreateProjectResponse>(
      Endpoints.projects.create,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response;
  } catch (error) {
    console.error("Error creating project:", error);
    throw error;
  }
};

interface GetAllProjectPayload {
  status: string | null;
  assigned_to_me: boolean | null;
  unassigned: boolean | null;
  search: string | null;
  sort_by: string | null;
  document_type: string | null;
  created_on: string | null;
  target_audience: string[] | null;
  product_mention: string[] | null;
  isReleased: boolean | null;
}
interface GetAllProjectResponse {
  _id: string;
  client_id: string;
  owner_id: string;
  name: string;
  no_of_documents: number;
  created_at: string;
  updated_at: string;
}
export const getAllProject = async (
  payload: GetAllProjectPayload
): Promise<GetAllProjectResponse[]> => {
  let url = Endpoints.projects.getAll + "?";
  if (payload.search && payload.search !== "") {
    url += `search=${payload.search}` + "&";
  }
  if (payload.assigned_to_me && payload.assigned_to_me !== null) {
    url += `assigned_to_me=${payload.assigned_to_me}` + "&";
  }
  if (payload.unassigned && payload.unassigned !== null) {
    url += `unassigned=${payload.unassigned}` + "&";
  }
  if (payload.status && payload.status !== "") {
    url += `status=${payload.status}` + "&";
  }
  if (payload.sort_by && payload.sort_by !== "") {
    url += `sort_by=${payload.sort_by}` + "&";
  }
  if (payload.document_type && payload.document_type !== "") {
    url += `document_type=${payload.document_type}` + "&";
  }
  if (payload.created_on && payload.created_on !== "") {
    url += `created_on=${payload.created_on}` + "&";
  }
  if (payload.target_audience && payload.target_audience.length > 0) {
    url += `target_audience=${payload.target_audience}` + "&";
  }
  if (payload.product_mention && payload.product_mention.length > 0) {
    url += `product_mention=${payload.product_mention}` + "&";
  }
  if (payload.isReleased && payload.isReleased) {
    url += `isReleased=${payload.isReleased}`;
  }
  try {
    const response = await GET<GetAllProjectResponse[]>(url);
    return response;
  } catch (error) {
    console.error("Error fetching all projects:", error);
    throw error;
  }
};

interface GetAllProjectNamesResponse {
  _id: string;
  name: string;
}
export const getAllProjectNames = async (): Promise<
  GetAllProjectNamesResponse[]
> => {
  try {
    const response = await GET<GetAllProjectNamesResponse[]>(
      Endpoints.projects.getAllNames
    );
    return response;
  } catch (error) {
    console.error("Error fetching all project names:", error);
    throw error;
  }
};

interface DeleteProjectbyIDPayload {
  projectID: string;
}
export const deleteProjectbyID = async (payload: DeleteProjectbyIDPayload) => {
  const url = Endpoints.projects.deleteById(payload.projectID);
  try {
    const response = await DELETE(url);
    return response;
  } catch (error) {
    console.error("Error fetching project by ID:", error);
    throw error;
  }
};

interface GetProjectDocumentsPayload {
  projectID: string;
  status: string | null;
  search: string | null;
  sort_by: string | null;
  document_type: string | null;
  target_audience: string[] | null;
  product_mention: string[] | null;
  first_use_date: string | null;
  as_of_date: string | null;
  content_update_freq: string[] | null;
  assigned_to: string[] | null;
  documentStatus: string[] | null;
}
interface GetProjectDocumentsResponse {
  _id: string;
  client_id: string;
  owner_id: string;
  name: string;
  created_at: string;
  updated_at: string;
  documents: {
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
    status: string;
    created_at: string;
    updated_at: string;
    no_of_versions: number;
    assigned_reviewers?: string[];
    isReleased?: boolean;
  }[];
}
export const getProjectDocuments = async (
  payload: GetProjectDocumentsPayload
): Promise<GetProjectDocumentsResponse> => {
  let url = Endpoints.projects.getDocuments(payload.projectID) + "?";
  if (payload.search) {
    url += `search=${payload.search}` + "&";
  }
  if (payload.status) {
    url += `status=${payload.status}` + "&";
  }
  if (payload.sort_by) {
    url += `sort_by=${payload.sort_by}` + "&";
  }
  if (payload.document_type && payload.document_type !== "") {
    url += `document_type=${payload.document_type}` + "&";
  }
  if (payload.target_audience && payload.target_audience.length > 0) {
    url += `target_audience=${payload.target_audience}` + "&";
  }
  if (payload.product_mention && payload.product_mention.length > 0) {
    url += `product_mention=${payload.product_mention}` + "&";
  }
  if (payload.first_use_date && payload.first_use_date !== "") {
    url += `first_use_date=${payload.first_use_date}` + "&";
  }
  if (payload.as_of_date && payload.as_of_date !== "") {
    url += `as_of_date=${payload.as_of_date}` + "&";
  }
  if (payload.content_update_freq && payload.content_update_freq.length > 0) {
    url += `content_update_freq=${payload.content_update_freq}` + "&";
  }
  if (payload.documentStatus && payload.documentStatus.length > 0) {
    url += `document_status=${payload.documentStatus}` + "&";
  }
  if (payload.assigned_to && payload.assigned_to.length > 0) {
    url += `assigned_to=${payload.assigned_to}`;
  }
  try {
    const response = await GET<GetProjectDocumentsResponse>(url);
    return response;
  } catch (error) {
    console.error("Error fetching project documents:", error);
    throw error;
  }
};

interface GetDocumentComparisionPayload {
  version_id_1: string;
  version_id_2: string;
}
interface GetDocumentComparisionResponse {
  comparison_id: string;
  result: {
    comparison_summary: string;
    differences: {
      type: string;
      location: string;
      description: string;
      document_a: string;
      document_b: string;
    }[];
  };
}
export const getDocumentVersionComparision = async (
  payload: GetDocumentComparisionPayload
): Promise<GetDocumentComparisionResponse> => {
  const url = Endpoints.projects.getDocumentComparision;
  try {
    const response = await POST<GetDocumentComparisionResponse>(url, payload);
    return response;
  } catch (error) {
    console.error("Error fetching project documents:", error);
    throw error;
  }
};

interface GetDocumentVersionComparisionByComparisionIDPayload {
  comparison_id: string;
}
interface GetDocumentVersionComparisionByComparisionIDResponse {
  _id: string;
  created_at: string;
  updated_at: string;
  version1_id: string;
  version2_id: string;
  gcs_link_version1: string;
  gcs_link_version2: string;
  compared_at: string;
  gemini_comparison_result: {
    comparison_summary: string;
    differences: {
      type: string;
      location: string;
      description: string;
      document_a: string;
      document_b: string;
    }[];
  };
}
export const getDocumentVersionComparisionByComparisionID = async (
  payload: GetDocumentVersionComparisionByComparisionIDPayload
): Promise<GetDocumentVersionComparisionByComparisionIDResponse> => {
  const url = Endpoints.projects.getDocumentComparisionByComparisionID(
    payload.comparison_id
  );
  try {
    const response =
      await GET<GetDocumentVersionComparisionByComparisionIDResponse>(url);
    return response;
  } catch (error) {
    console.error("Error fetching project documents:", error);
    throw error;
  }
};
