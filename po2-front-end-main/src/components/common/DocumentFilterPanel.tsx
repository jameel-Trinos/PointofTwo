import { useState, type Dispatch, type SetStateAction } from "react";
import AssignedToDropdown from "../projects/AssignedToDropdown";
import ContentFrequencyDropdown from "../projects/ContentFrequencyDropdown";
import DocumentTypeDropdown from "../projects/DocumentTypeDropdown";
import ProductMentionDropdown from "../projects/ProductMentionDropdown";
import Sheet from "./Sheet";
import { DOCUMENT_TARGET_AUDIENCE_DATA } from "@/data/document";

type Props = {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  onApply: (filters: {
    documentType: string;
    createdOn: string;
    asOfDate: string;
    contentUpdateFrequency: string[];
    assignedTo: string[];
    audience: string[];
    productMention: string[];
    documentStatus: string[];
  }) => void;
  initialValues: {
    documentType: string;
    createdOn: string;
    asOfDate: string;
    contentUpdateFrequency: string[];
    assignedTo: string[];
    audience: string[];
    productMention: string[];
    documentStatus: string[];
  };
};

export default function DocumentFilterPanel({
  open,
  setOpen,
  onApply,
  initialValues,
}: Props) {
  const [documentStatus, setDocumentStatus] = useState(
    initialValues.documentStatus
  );
  const [documentType, setDocumentType] = useState(initialValues.documentType);
  const [createdOn, setCreatedOn] = useState(initialValues.createdOn);
  const [asOfDate, setAsOfDate] = useState(initialValues.asOfDate);
  const [contentUpdateFrequency, setContentUpdateFrequency] = useState(
    initialValues.contentUpdateFrequency
  );
  const [assignedTo, setAssignedTo] = useState(initialValues.assignedTo);
  const [audience, setAudience] = useState(initialValues.audience);
  const [productMention, setProductMention] = useState(
    initialValues.productMention
  );
  const [productMentionChecked, setProductMentionChecked] = useState<boolean>(
    initialValues.productMention.length > 0 ? true : false
  );

  const applyFilters = () => {
    onApply({
      documentType,
      createdOn,
      asOfDate,
      contentUpdateFrequency,
      assignedTo,
      audience,
      productMention,
      documentStatus,
    });
  };

  const clearFilters = () => {
    setDocumentStatus([]);
    setDocumentType("");
    setCreatedOn("");
    setAsOfDate("");
    setContentUpdateFrequency([]);
    setAssignedTo([]);
    setAudience([]);
    setProductMention([]);
    onApply({
      documentType: "",
      createdOn: "",
      asOfDate: "",
      contentUpdateFrequency: [],
      assignedTo: [],
      audience: [],
      productMention: [],
      documentStatus: [],
    });
  };

  return (
    <Sheet isOpen={open} setIsOpen={setOpen} width="min-w-[30vw]">
      <div className="px-6 pb-6 flex flex-col h-[95vh]">
        <div className="flex items-center gap-4 mb-4">
          <h2 className="text-xl font-semibold">Filters</h2>
        </div>

        <hr className="mb-6" />

        <div className="flex-1 overflow-y-auto pr-2">
          <div className="mb-6">
            <label className="dm-paragraph1 block mb-4">Document status</label>
            <div className="flex flex-row gap-1.5 border-b border-gray-200">
              <label className="flex items-center dm-caption1 gap-2 mb-4">
                <input
                  type="checkbox"
                  checked={documentStatus.includes("In Compliance Review")}
                  onChange={() => {
                    if (documentStatus.includes("In Compliance Review")) {
                      const stat = [...documentStatus]?.filter(
                        (s) => s != "In Compliance Review"
                      );
                      setDocumentStatus(stat);
                    } else {
                      setDocumentStatus([
                        ...documentStatus,
                        "In Compliance Review",
                      ]);
                    }
                  }}
                  className="w-4 h-4"
                />
                In Compliance Review
              </label>
              <label className="flex items-center dm-caption1 gap-2 mb-4">
                <input
                  type="checkbox"
                  checked={documentStatus.includes("Approved")}
                  onChange={() => {
                    if (documentStatus.includes("Approved")) {
                      const stat = [...documentStatus]?.filter(
                        (s) => s != "Approved"
                      );
                      setDocumentStatus(stat);
                    } else {
                      setDocumentStatus([...documentStatus, "Approved"]);
                    }
                  }}
                  className="w-4 h-4"
                />
                Approved
              </label>
              <label className="flex items-center dm-caption1 gap-2 mb-4">
                <input
                  type="checkbox"
                  checked={documentStatus.includes("Not Approved")}
                  onChange={() => {
                    if (documentStatus.includes("Not Approved")) {
                      const stat = [...documentStatus]?.filter(
                        (s) => s != "Not Approved"
                      );
                      setDocumentStatus(stat);
                    } else {
                      setDocumentStatus([...documentStatus, "Not Approved"]);
                    }
                  }}
                  className="w-4 h-4"
                />
                Not Approved
              </label>
            </div>
          </div>
          <div className="mb-6">
            <label className="dm-paragraph1 block mb-4">Document type</label>
            <DocumentTypeDropdown
              value={documentType}
              onChange={(value) => {
                setDocumentType(value);
              }}
            />
          </div>

          <div className="mb-6 border-t border-[#E6E6E8]">
            <label className="dm-paragraph1 block mt-4 mb-4">
              Anticipated first use date
            </label>
            <input
              type="date"
              value={createdOn}
              onChange={(e) => setCreatedOn(e.target.value)}
              className="w-full h-11 border border-[#0F7654] rounded-md px-4 py-2 text-sm"
            />
          </div>

          <div className="mb-6 border-t border-[#E6E6E8]">
            <label className="dm-paragraph1 block mt-4 mb-4">
              "As Of" date of content
            </label>
            <input
              type="date"
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
              className="w-full h-11 border border-[#0F7654] rounded-md px-4 py-2 text-sm"
            />
          </div>

          <div className="mb-6 border-t border-[#E6E6E8]">
            <label className="dm-paragraph1 block mt-4 mb-4">
              Content update frequency
            </label>
            <ContentFrequencyDropdown
              value={contentUpdateFrequency}
              onChange={(value) => {
                setContentUpdateFrequency(value);
              }}
            />
          </div>

          <div className="mb-6 border-t border-[#E6E6E8]">
            <label className="dm-paragraph1 block mt-4 mb-4">Assigned to</label>
            <AssignedToDropdown
              value={assignedTo}
              onChange={(value) => {
                setAssignedTo(value);
              }}
            />
          </div>

          <div className="mb-6 border-t border-[#E6E6E8]">
            <label className="dm-paragraph1 block mt-4 mb-2">
              Target audience
            </label>
            <div className="flex flex-col gap-y-4 dm-caption1">
              {DOCUMENT_TARGET_AUDIENCE_DATA.map((label) => (
                <label key={label} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={audience.includes(label)}
                    onChange={() => {
                      if (audience.includes(label)) {
                        const aud = [...audience].filter((a) => a != label);
                        setAudience(aud);
                      } else {
                        setAudience([...audience, label]);
                      }
                    }}
                    className="w-4 h-4"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div className="mb-6 border-t border-[#E6E6E8]">
            <label className="dm-paragraph1 block mt-4 mb-2">
              Product mention
            </label>
            <div className="flex items-center gap-6 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="Productmention"
                  value="Yes"
                  checked={productMentionChecked}
                  onChange={() => {
                    setProductMentionChecked(!productMentionChecked);
                  }}
                />
                Yes
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="Productmention"
                  value="No"
                  checked={!productMentionChecked}
                  onChange={() => {
                    setProductMentionChecked(!productMentionChecked);
                  }}
                />
                No
              </label>
            </div>

            {productMentionChecked && (
              <div className="mt-4">
                <ProductMentionDropdown
                  value={productMention}
                  onChange={(value) => {
                    setProductMention(value);
                  }}
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-auto pt-4 border-t border-gray-200 flex gap-4">
          <button
            onClick={clearFilters}
            className="flex-1 border border-gray-300 rounded-lg py-2 text-sm"
          >
            Clear all
          </button>
          <button
            onClick={applyFilters}
            className="flex-1 text-white rounded-lg py-3 text-sm"
            style={{
              background:
                "linear-gradient(104.37deg, #06B1ED -69.65%, #04C282 128.11%)",
            }}
          >
            Show results
          </button>
        </div>
      </div>
    </Sheet>
  );
}
