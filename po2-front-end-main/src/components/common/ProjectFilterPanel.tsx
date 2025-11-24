import { useState, type Dispatch, type SetStateAction } from "react";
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
    audience: string[];
    productMention: string[];
  }) => void;
  initialValues: {
    documentType: string;
    createdOn: string;
    audience: string[];
    productMention: string[];
  };
};

export default function ProjectFilterPanel({
  open,
  setOpen,
  onApply,
  initialValues,
}: Props) {
  const [documentType, setDocumentType] = useState(initialValues.documentType);
  const [createdOn, setCreatedOn] = useState(initialValues.createdOn);
  const [audience, setAudience] = useState(initialValues.audience);
  const [productMention, setProductMention] = useState(
    initialValues.productMention
  );
  const [productMentionChecked, setProductMentionChecked] = useState<boolean>(
    initialValues.productMention.length > 0 ? true : false
  );

  const applyFilters = () => {
    onApply({ documentType, createdOn, audience, productMention });
  };

  const clearFilters = () => {
    setDocumentType("");
    setCreatedOn("");
    setAudience([]);
    setProductMention([]);
    onApply({
      documentType: "",
      createdOn: "",
      audience: [],
      productMention: [],
    });
  };

  return (
    <Sheet isOpen={open} setIsOpen={setOpen} width="min-w-[30vw]">
      <div className="px-6 pb-6 flex flex-col h-full">
        <div className="flex items-center gap-4 mb-4">
          <h2 className="text-xl font-semibold">Filters</h2>
        </div>

        <hr className="mb-6" />
        <div className="mb-6 ">
          <label className="text-sm font-medium block mb-4">
            Document type
          </label>
          <DocumentTypeDropdown
            value={documentType}
            onChange={(value) => {
              setDocumentType(value);
            }}
          />
        </div>
        <div className="mb-6 border-t border-[#E6E6E8] ">
          <label className="text-sm font-medium block mt-4 mb-4">
            Created on
          </label>
          <input
            type="date"
            value={createdOn}
            onChange={(e) => setCreatedOn(e.target.value)}
            className="w-full h-11 border border-[#0F7654] rounded-md px-4 py-2 text-sm"
          />
        </div>
        <div className="mb-6 border-t border-[#E6E6E8]">
          <label className="text-sm font-medium block mt-4 mb-2">
            Target audience
          </label>
          <div className="flex flex-col gap-y-4 text-sm mb-6">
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

          <div className="mb-6 border-t border-[#E6E6E8]">
            <label className="text-sm font-medium block mt-4 mb-2">
              Product mention
            </label>
            <div className="flex items-center  gap-6 text-sm">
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
