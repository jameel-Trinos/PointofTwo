export type NotificationData = {
  id: string;
  type: "success" | "flag" | "file" | "reminder";
  hasUnread?: boolean;
  timestamp: string;
  content: {
    text: string;
    links?: Array<{
      text: string;
      href: string;
    }>;
    subtitle?: string;
  };
};

// Sample data that could be fetched from an API
export const mockNotifications: NotificationData[] = [
  {
    id: "1",
    type: "success",
    hasUnread: true,
    timestamp: "8 mins ago",
    content: {
      text: "was marked compliant by Jacob Andrews.",
      links: [
        {
          text: "Global Equity Fund Black Rock_Advertising_03/18/25",
          href: "#",
        },
      ],
    },
  },
  {
    id: "2",
    type: "file",
    timestamp: "8 mins ago",
    content: {
      text: "You submitted for review",
      links: [
        {
          text: "Global Equity Fund Black Rock_Advertising_03/18/25",
          href: "#",
        },
      ],
    },
  },
  {
    id: "3",
    type: "flag",
    hasUnread: true,
    timestamp: "12:34 pm",
    content: {
      text: "AI flagged 3 potential issues in",
      links: [
        {
          text: "Global Equity Fund Black Rock_Advertising_03/18/25",
          href: "#",
        },
      ],
    },
  },
  {
    id: "4",
    type: "file",
    timestamp: "11:28 am",
    content: {
      text: "Jacob Andrews has shared compliance review feedback on",
      links: [
        {
          text: "Global Equity Fund Black Rock_Advertising_03/18/25",
          href: "#",
        },
      ],
    },
  },
  {
    id: "5",
    type: "reminder",
    timestamp: "11:28 am",
    content: {
      text: "Reminder: You have 2 documents pending submission for review.",
      subtitle:
        '"Global Equity Fund Black Rock_Advertising_03/18/25" and "Global Equity Fund Black Rock_Brochure_03/18/25" are still in draft state.',
    },
  },
  {
    id: "6",
    type: "success",
    hasUnread: true,
    timestamp: "8 mins ago",
    content: {
      text: "was approved by Compliance Reviewer",
      links: [
        {
          text: "Global Equity Market Neutral Fund",
          href: "#",
        },
      ],
    },
  },
  {
    id: "7",
    type: "flag",
    hasUnread: true,
    timestamp: "12:34 pm",
    content: {
      text: "Comments have been shared on. It's been over 24 hours—please review and take action.",
      links: [
        {
          text: "Global Equity Fund Black Rock_Advertising_03/18/25",
          href: "#",
        },
      ],
    },
  },
  {
    id: "8",
    type: "file",
    timestamp: "11:28 am",
    content: {
      text: "Jacob Andrews has shared compliance review feedback on",
      links: [
        {
          text: "Global Equity Fund Black Rock_Advertising_03/18/25",
          href: "#",
        },
      ],
    },
  },
  {
    id: "9",
    type: "reminder",
    timestamp: "11:28 am",
    content: {
      text: "Reminder: You have 2 documents pending submission for review.",
      subtitle:
        '"Global Equity Fund Black Rock_Advertising_03/18/25" and "Global Equity Fund Black Rock_Brochure_03/18/25" are still in draft state.',
    },
  },
  {
    id: "10",
    type: "success",
    hasUnread: true,
    timestamp: "8 mins ago",
    content: {
      text: "was marked compliant by Jacob Andrews.",
      links: [
        {
          text: "Global Equity Fund Black Rock_Advertising_03/18/25",
          href: "#",
        },
      ],
    },
  },
  {
    id: "11",
    type: "file",
    timestamp: "8 mins ago",
    content: {
      text: "You submitted for review",
      links: [
        {
          text: "Global Equity Fund Black Rock_Advertising_03/18/25",
          href: "#",
        },
      ],
    },
  },
  {
    id: "12",
    type: "flag",
    hasUnread: true,
    timestamp: "12:34 pm",
    content: {
      text: "AI flagged 3 potential issues in",
      links: [
        {
          text: "Global Equity Fund Black Rock_Advertising_03/18/25",
          href: "#",
        },
      ],
    },
  },
  {
    id: "13",
    type: "file",
    timestamp: "11:28 am",
    content: {
      text: "Jacob Andrews has shared compliance review feedback on",
      links: [
        {
          text: "Global Equity Fund Black Rock_Advertising_03/18/25",
          href: "#",
        },
      ],
    },
  },
  {
    id: "14",
    type: "reminder",
    timestamp: "11:28 am",
    content: {
      text: "Reminder: You have 2 documents pending submission for review.",
      subtitle:
        '"Global Equity Fund Black Rock_Advertising_03/18/25" and "Global Equity Fund Black Rock_Brochure_03/18/25" are still in draft state.',
    },
  },
];

// Sample data grouping by date
export const groupedNotifications = {
  Today: [mockNotifications[0], mockNotifications[1]],
  Yesterday: mockNotifications.slice(2),
};

// Utility function to filter notifications
export const filterNotifications = (
  notifications: NotificationData[],
  filter: "all" | "unread" | "read"
): NotificationData[] => {
  if (filter === "all") return notifications;
  if (filter === "unread") return notifications.filter((n) => n.hasUnread);
  return notifications.filter((n) => !n.hasUnread);
};

// Utility to group notifications by date
export const groupByDate = (
  notifications: NotificationData[]
): Record<string, NotificationData[]> => {
  console.log(notifications);
  return groupedNotifications;
};
