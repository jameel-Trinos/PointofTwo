import { SpecialZoomLevel, Viewer, Worker } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";
import React, { Suspense } from "react";
import { Spinner } from "../ui/spinner";

type VersionCardProps = {
  fileUrl: string;
  suggestion?: string;
};

const VersionCard: React.FC<VersionCardProps> = ({ fileUrl }) => {
  return (
    <Suspense fallback={<Spinner size={"lg"} />}>
      <div className="rounded-lg shadow border w-full bg-gray-100 min-w-0">
        <div className="flex w-full border rounded overflow-hidden bg-white min-w-0">
          <div className="flex-1 overflow-auto max-h-[750px] min-w-0">
            <div className="w-full max-w-full overflow-auto">
              <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
                <Viewer
                  fileUrl={fileUrl || ""}
                  defaultScale={SpecialZoomLevel.PageFit}
                />
              </Worker>
            </div>
          </div>
        </div>
      </div>
    </Suspense>
  );
};

export default VersionCard;
