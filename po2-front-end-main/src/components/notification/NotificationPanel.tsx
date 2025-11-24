import React, { useState } from "react";
import { Check, Flag, File, Bell } from "lucide-react";
import {
  type NotificationData,
  mockNotifications,
  filterNotifications,
  groupByDate,
} from "./DemoData";

const NotificationTab = ({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) => (
  <button
    className={`flex-1 py-3 text-center text-sm mx-3 font-medium transition-colors lg:mx-1 ${
      active
        ? "bg-emerald-500 text-white"
        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
    }`}
    onClick={onClick}
  >
    {label}
  </button>
);

const NotificationDate = ({ date }: { date: string }) => (
  <div className="py-2 px-4 text-center dm-caption1 text-gray-600 border-b border-gray-200">
    {date}
  </div>
);

const TimeStamp = ({ time }: { time: string }) => (
  <div className="dm-caption1 text-gray-500 min-w-16 text-right">{time}</div>
);

const NotificationIcon = ({
  type,
  hasUnread = false,
}: {
  type: NotificationData["type"];
  hasUnread?: boolean;
}) => {
  const baseClasses = "p-2 rounded-full";

  const iconMap = {
    success: {
      bg: "bg-emerald-100",
      icon: <Check size={20} className="text-emerald-500" />,
    },
    flag: {
      bg: "bg-red-100",
      icon: <Flag size={20} className="text-red-500" />,
    },
    file: {
      bg: "bg-blue-100",
      icon: <File size={20} className="text-blue-500" />,
    },
    reminder: {
      bg: "bg-gray-100",
      icon: <Bell size={20} className="text-gray-500" />,
    },
  };

  return (
    <div className="relative">
      {hasUnread && (
        <span className="absolute top-0 left-0 w-2 h-2 bg-emerald-500 rounded-full"></span>
      )}
      <div className={`${baseClasses} ${iconMap[type].bg}`}>
        {iconMap[type].icon}
      </div>
    </div>
  );
};

const NotificationLink = ({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) => (
  <a
    href={href}
    className="text-emerald-600 hover:text-emerald-700 hover:underline"
  >
    {children}
  </a>
);

const NotificationContent = ({
  notification,
}: {
  notification: NotificationData;
}) => {
  const { content } = notification;
  let parts = content.text.split(/(\[\[LINK\]\])/);
  let linkIndex = 0;

  if (!content.links || content.links.length === 0) {
    return (
      <>
        <div>{content.text}</div>
        {content.subtitle && (
          <div className="mt-1 text-xs text-gray-600">{content.subtitle}</div>
        )}
      </>
    );
  }

  return (
    <>
      <div>
        {content.text.includes("[[LINK]]") ? (
          parts.map((part, index) => {
            if (
              part === "[[LINK]]" &&
              content.links &&
              linkIndex < content.links.length
            ) {
              const link = content.links[linkIndex++];
              return (
                <NotificationLink key={index} href={link.href}>
                  {link.text}
                </NotificationLink>
              );
            }
            return part;
          })
        ) : (
          <>
            {content.links[0] && (
              <NotificationLink href={content.links[0].href}>
                {content.links[0].text}
              </NotificationLink>
            )}{" "}
            {content.text}
          </>
        )}
      </div>
      {content.subtitle && (
        <div className="mt-1 text-xs text-gray-600">{content.subtitle}</div>
      )}
    </>
  );
};

const NotificationItem = ({
  notification,
}: {
  notification: NotificationData;
}) => (
  <div className="flex items-start gap-4 py-6 px-12 border-b border-gray-100">
    <NotificationIcon
      type={notification.type}
      hasUnread={notification.hasUnread}
    />
    <div className="flex-1 min-w-0 text-sm">
      <NotificationContent notification={notification} />
    </div>
    <TimeStamp time={notification.timestamp} />
  </div>
);

const NotificationPanel = ({
  isOpen = true,
}: {
  isOpen?: boolean;
  onClose?: () => void;
}) => {
  const [activeTab, setActiveTab] = useState<"all" | "unread" | "read">("all");
  const [notifications] = useState<NotificationData[]>(mockNotifications);

  const filteredNotifications = filterNotifications(notifications, activeTab);
  const groupedNotifs = groupByDate(filteredNotifications);

  if (!isOpen) return null;

  return (
    <div className="absolute left-0 lg:left-0 top-0 lg:top-0 lg:bottom-0 w-full lg:w-[26.5vw] bg-white shadow-lg flex flex-col z-50 lg:rounded-[12px]">
      <div className="flex justify-between items-center p-4 ">
        <h2 className="afacad-subheading px-2 text-[#000000]">Notifications</h2>
        <button className="text-emerald-600 text-sm hover:underline lg:flex sm:hidden">
          Mark all as read
        </button>
      </div>
      <div className="flex">
        <NotificationTab
          label="All"
          active={activeTab === "all"}
          onClick={() => setActiveTab("all")}
        />
        <NotificationTab
          label="Unread"
          active={activeTab === "unread"}
          onClick={() => setActiveTab("unread")}
        />
        <NotificationTab
          label="Read"
          active={activeTab === "read"}
          onClick={() => setActiveTab("read")}
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {Object.entries(groupedNotifs).map(([date, dateNotifications]) => (
          <div key={date}>
            <NotificationDate date={date} />
            {dateNotifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
              />
            ))}
          </div>
        ))}

        {Object.keys(groupedNotifs).length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <Bell size={48} className="mb-4 opacity-30" />
            <p>No notifications in this category</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationPanel;
