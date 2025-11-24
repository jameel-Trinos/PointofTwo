import { DocumentStatus, DocumentVersionStatus } from "@/data/common";
import { auditHistorybyID } from "@/lib/services/document.service";
import { DateESTFormatter } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { Circle } from "lucide-react";

const COLORS = [
  "text-teal-500",
  "text-blue-500",
  "text-purple-500",
  "text-gray-500",
  "text-purple-500",
];

type Props = {
  projectID: string;
  documentID: string;
};

export default function AuditHistorySidebar({ documentID, projectID }: Props) {
  const { data: AuditData } = useQuery({
    queryKey: ["projects", projectID, "document", documentID, "audit-history"],
    queryFn: () =>
      auditHistorybyID({
        documentID: documentID,
      }),
  });

  return (
    <div className="w-full  bg-white rounded-t-3xl md:rounded-3xl p-4 sm:p-6 lg:h-[100vh]  overflow-y-auto max-h-full">
      <h2 className="text-lg lg:flex font-semibold text-gray-900 mb-4 sm:hidden pb-2 border-b border-gray-200">
        Audit history
      </h2>

      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-2 top-1 bottom-0 w-px bg-gray-200"></div>

        {/* Audit items */}
        <div className="space-y-6">
          {AuditData?.audits?.reverse().map((item) => (
            <div key={item._id} className="relative pl-10">
              {/* Timeline dot */}
              <div className="absolute left-0 top-1.5">
                <Circle
                  className={`h-4 w-4 fill-current stroke-current ${
                    COLORS[Math.floor(Math.random() * COLORS.length)]
                  }`}
                />
              </div>

              {/* Content */}
              <div>
                <div
                  className={`text-xs font-semibold uppercase ${
                    COLORS[Math.floor(Math.random() * COLORS.length)]
                  } mb-1`}
                >
                  {DocumentVersionStatus[
                    item.status as keyof typeof DocumentVersionStatus
                  ] ||
                    DocumentStatus[item.status as keyof typeof DocumentStatus]}
                </div>
                <div className="text-sm text-gray-800">
                  {item.by_user_name && (
                    <span>
                      {item.by_user_name} {}{" "}
                    </span>
                  )}
                  <span className="font-medium">{item.version_name}</span>
                  {/* {!item.actor && item.action && <span> {item.action}</span>} */}
                  {/* {item.description && <span> {item.description}</span>} */}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {DateESTFormatter(item.created_at)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
