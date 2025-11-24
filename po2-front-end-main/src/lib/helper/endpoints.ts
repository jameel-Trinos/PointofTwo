export const BASE_URL = import.meta.env.VITE_BASE_URL;

export const Endpoints = {
  user: {
    get: "users/me",
    getClient: "/users/client-id",
    getReviewers: "users/reviewers",
    getStats: (role: string) => `users/stats/${role}`,
    getUserbyID: (id: string) => `users/${id}`,
  },
  projects: {
    create: "projects",
    getAll: "projects",
    getAllNames: "projects/names",
    getById: (id: string) => `projects/${id}`,
    deleteById: (id: string) => `projects/${id}`,
    getDocuments: (id: string) => `projects/${id}/documents`,
    getDocumentComparision: "projects/compare-documents",
    getDocumentComparisionByComparisionID: (id: string) =>
      `projects/compare-documents/${id}`,
  },
  documents: {
    create: "documents",
    getById: (id: string) => `documents/${id}`,
    deleteById: (id: string) => `documents/${id}`,
    auditHistorybyID: (id: string) => `audits/${id}`,
    getContentByDocumentId: (id: string) => `documents/${id}/content`,
    getAllVersionsByDocumentId: (id: string) => `documents/${id}/versions`,
    getVersionByVersionId: (id: string) => `documents/versions/${id}`,
    createVersionsByDocumentId: (id: string) => `documents/${id}/versions`,
    getComplianceCheckByDocumentId: (id: string) =>
      `documents/${id}/compliance-check`,
    createCommentByDocumentId: (id: string) => `documents/${id}/comments`,
    markCommentasDoneByCommentId: (id: string) =>
      `/documents/comments/${id}/resolve`,
    replyCommentasDoneByCommentId: (id: string) => `/documents/comments/${id}`,
    getAllCommentsByDocumentId: (id: string) => `documents/${id}/comments`,
    relaseDocumentByDocumentId: (id: string) => `documents/${id}/release`,
    makeDocumentMineByDocumentId: (id: string) =>
      `documents/${id}/make-it-mine`,

    getDocumentComplianceResultByDocumentVersionId: (id: string) =>
      `documents/${id}/report/json`,
    getDocumentComparisionsStatusByDocumentVersionId: (id: string) =>
      `documents/${id}/status`,

    accept_regectDocumentComplianceCheckByDocumentId: (id: string) =>
      `projects/${id}/review-items`,

    assignForReview: "documents/assign-for-review",

    reRunAICompliance: "/documents/documents/reprocess-version",

    tellMeWhy: (versionID: string, sectionID: string) =>
      `/projects/tell-me-why?version_id=${versionID}&section_id=${sectionID}`,

    sendDocumentToOwner: (id: string) => `/documents/${id}/send-to-owner`,

    downloadDocumentReport: (id: string) => `/documents/${id}/report/download`,
  },
};
