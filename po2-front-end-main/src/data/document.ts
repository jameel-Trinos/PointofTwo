const DOCUMENT_TYPE_DATA = [
  "Advertising",
  "Article Reprint",
  "Brochure",
  "Commentary",
  "Conference Call / Replay / Podcast / Webinar",
  "Email Blast",
  "Fact Sheet",
  "Investment Analysis Tool",
  "Presentation Deck",
  "Press Release",
  "Research / White Paper / Market Commentary / Newsletter",
  "Sales Idea / Questionnaire (RFPs, RFIs, DDQs)",
  "Script / Talking Points",
  "Social Media",
  "Video",
  "Web Page(s)",
];

const DOCUMENT_CONTENT_UPDATE_FREQUENCY_DATA = [
  "Weekly",
  "Monthly",
  "Quarterly",
  "Semi-annually",
  "Annual",
  "One-time use",
  "As needed",
];

const DOCUMENT_TARGET_AUDIENCE_DATA = [
  "Retail",
  "Financial professionals",
  "Internal use only",
  "Accredited investors",
  "QIBs",
];

const DOCUMENT_PRODUCT_MENTION_DATA = [
  "Open End Funds",
  "Close End Funds",
  "ETFs",
  "CITs",
  "SMAs",
];

const DOCUMENT_REVIEWER_OPTIONS = [
  "Compliance Reviewer",
  "Supervisor",
  "SME Reviewer",
  "Content Owner",
];

const DOCUMENT_REVIEWER_OPTIONS_MAP = {
  "Compliance Reviewer": "reviewer",
  Supervisor: "supervisor",
  "SME Reviewer": "sme_reviewer",
  "Content Owner": "owner",
};

const REJECT_SUGGESTION_DATA = [
  {
    title: "Factually incorrect",
    subtext: "The suggestion contains inaccurate or misleading information.",
  },
  {
    title: "Misunderstood context",
    subtext: "AI misinterpreted the content’s intent or usage.",
  },
  {
    title: "Regulatory view differs",
    subtext:
      "You interpret the rule differently based on guidance or jurisdiction.",
  },
  {
    title: "No compliance concern",
    subtext:
      "The content is either already compliant or not subject to regulatory requirements.",
  },
  {
    title: "Conflicts with firm policy",
    subtext:
      "The suggestion goes against internal policies, templates, or brand standards.",
  },
  {
    title: "Other",
    subtext: "",
  },
];

export {
  DOCUMENT_CONTENT_UPDATE_FREQUENCY_DATA,
  DOCUMENT_PRODUCT_MENTION_DATA,
  DOCUMENT_REVIEWER_OPTIONS,
  DOCUMENT_REVIEWER_OPTIONS_MAP,
  DOCUMENT_TARGET_AUDIENCE_DATA,
  DOCUMENT_TYPE_DATA,
  REJECT_SUGGESTION_DATA,
};
