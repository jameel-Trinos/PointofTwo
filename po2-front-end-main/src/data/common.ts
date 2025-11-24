const SORT_OPTIONS = ["Newest First", "Oldest First"];

const DocumentStatus = {
  pending: "Pending",
  in_compliance_review: "In Compliance Review",
  approved: "Approved",
};

const DocumentStatusReverse = {
  Pending: "pending",
  "In Compliance Review": "in_compliance_review",
  Approved: "approved",
};

const DocumentVersionStatus = {
  in_ai_compliance_review: "In AI Review",
  ai_compliance_review_completed: "AI Review Complete",
  ai_compiance_review_completed: "AI Review Complete",
  in_compliance_review: "In Review",
  draft: "In Draft",
  not_approved: "Not Approved",
  approved: "Approved",
  released: "Released",
};

const DocumentVersionStatusReverse = {
  "In AI Review": "in_ai_compliance_review",
  "AI Review Complete": "ai_compliance_review_completed",
  "In Review": "in_compliance_review",
  "In Draft": "draft",
  "Not Approved": "not_approved",
  Approved: "approved",
  Released: "released",
};

const StatusStyles = {
  pending: "bg-yellow-100 text-yellow-700",
  in_ai_compliance_review: "bg-yellow-100 text-yellow-700",
  ai_compliance_review_completed: "bg-green-100 text-green-700",
  ai_compiance_review_completed: "bg-green-100 text-green-700",
  in_compliance_review: "bg-yellow-100 text-yellow-700",
  draft: "",
  not_approved: "bg-red-100 text-red-700",
  approved: "bg-green-100 text-green-700",
};

export {
  DocumentStatus,
  DocumentStatusReverse,
  DocumentVersionStatus,
  DocumentVersionStatusReverse,
  SORT_OPTIONS,
  StatusStyles,
};
