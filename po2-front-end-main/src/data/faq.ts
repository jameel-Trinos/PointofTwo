const FAQS_DATA = [
  {
    title: "Getting Started",
    sub_sections: [
      {
        question: "What is Power of Two?",
        answer:
          "Power of Two is an AI-powered compliance review platform that helps teams review marketing content for regulatory compliance with SEC",
      },
      {
        question: "How do I create a project?",
        answer:
          "To create a project, simply upload a document that needs AI analysis and fill out the form about your document. You can track and manage different versions of that document within the project.",
      },
    ],
  },
  {
    title: "AI Review Process",
    sub_sections: [
      {
        question: "What happens after I upload a document?",
        answer:
          "The AI scans the document and flags any potential compliance issues. Each issue comes with an explanation and a recommendation.",
      },
      {
        question: "Can I ask the AI questions about its suggestions?",
        answer:
          "Yes. You can interact with the AI assistant to ask questions like “Why is this flagged?” directly within the suggestion box.",
      },
      {
        question: "What does it mean to ignore a suggestion?",
        answer:
          "If you believe a suggestion isn’t relevant, you can choose to ignore it. You’ll be asked to provide a reason to help improve future AI recommendations.",
      },
    ],
  },
  {
    title: "Review & Approval Flow",
    sub_sections: [
      {
        question:
          "What’s the role of the content owner vs. the compliance reviewer?",
        answer:
          "The content owner uploads and edits documents based on AI suggestions. The compliance reviewer verifies the changes, adds comments if needed, and either approves the file or sends it back.",
      },
      {
        question: "What happens after a document is approved by the reviewer?",
        answer:
          "Once approved, the document is marked as ready for regulatory filing and can be submitted to external authorities.",
      },
      {
        question: "Can I compare different versions of a document?",
        answer:
          "Yes. You can compare the latest version of a document with any previous one to see changes, resolved issues, and ongoing compliance concerns.",
      },
    ],
  },
  {
    title: "Workflow & Statuses",
    sub_sections: [
      {
        question: "Can I reclaim a document I’ve released?",
        answer:
          "Yes, if no other reviewer has claimed it yet. Once claimed by someone else, you’ll need to wait until they release it again.",
      },
      {
        question: "Can documents be reassigned to another reviewer?",
        answer:
          "Yes. Compliance reviewers can release documents when needed, such as when unavailable to complete the review.",
      },
    ],
  },
];

export default FAQS_DATA;
