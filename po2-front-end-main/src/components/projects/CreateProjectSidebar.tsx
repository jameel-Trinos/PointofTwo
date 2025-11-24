import ProductMentionDropdown from "@/components/projects/ProductMentionDropdown";
import ProjectDropdown from "@/components/projects/ProjectDropdown";
import { DOCUMENT_CONTENT_UPDATE_FREQUENCY_DATA } from "@/data/document";
import { CircleX } from "lucide-react";
import { useEffect, type Dispatch, type SetStateAction } from "react";
import DocumentTypeDropdown from "./DocumentTypeDropdown";
import TargetAudienceDropdown from "./TargetAudienceDropdown";

interface Props {
  formData: {
    project_id: string;
    project_name: string;
    is_new_project: boolean;
    document_type: string;
    document_name: string;
    first_use_date: string;
    as_of_date: string;
    content_update_freq: string;
    target_audience: string;
    product_mention: string[];
    productMentionChecked: boolean;
  };
  setFormData: Dispatch<
    SetStateAction<{
      project_id: string;
      project_name: string;
      is_new_project: boolean;
      document_type: string;
      document_name: string;
      first_use_date: string;
      as_of_date: string;
      content_update_freq: string;
      target_audience: string;
      product_mention: string[];
      productMentionChecked: boolean;
    }>
  >;
  projectID?: string | null;
  file: File | null;
  setFile: Dispatch<SetStateAction<File | null>>;
}

const CreateProjectSidebar = ({
  formData,
  setFormData,
  projectID,
  file,
  setFile,
}: Props) => {
  useEffect(() => {
    if (formData.product_mention && formData.product_mention.length > 0) {
      setFormData({
        ...formData,
        productMentionChecked: true,
      });
    }
  }, [formData.product_mention]);

  return (
    <div className="bg-white p-6 sm:p-8 md:px-20 lg:px-6 rounded-none lg:rounded-lg lg:rounded-bl-[2rem] lg:rounded-tl-[2rem] relative flex flex-col h-full">
      <div className="flex-1 space-y-4 overflow-y-auto pb-16 md:pb-24">
        <h2 className="afacad-subheading1 bg-gradient-to-r from-[#268DB1] to-[#1CD798] bg-clip-text text-transparent">
          Help us understand your document
        </h2>
        <hr className="border-t border-gray-300 mb-6" />
        <div>
          <label className="block dm-caption1 mb-3">Name this project</label>
          <ProjectDropdown
            value={formData.project_id}
            onChange={(value) =>
              setFormData({
                ...formData,
                project_id: value._id,
                project_name: value.value,
                is_new_project: value.is_new_project,
              })
            }
            disabled={!!projectID}
          />
        </div>

        <div>
          <label className="block dm-caption1 mb-3">Document type</label>
          <DocumentTypeDropdown
            value={formData.document_type}
            onChange={(value) => {
              setFormData({
                ...formData,
                document_type: value,
              });
            }}
          />
        </div>

        <div>
          <label className="block dm-caption1 mb-3">Title of the Piece</label>
          <input
            type="text"
            name="documentName"
            value={formData.document_name}
            onChange={(e) =>
              setFormData({
                ...formData,
                document_name: e.target.value,
              })
            }
            className="w-full  border border-[#0F7654] px-3 py-2 rounded"
          />
          {file && (
            <div className="flex items-center gap-x-3 mt-2">
              <p className="text-[12px]">File : {file?.name}</p>
              <CircleX
                size={12}
                color="red"
                onClick={() => {
                  setFile(null);
                  setFormData({
                    ...formData,
                    document_name: "",
                  });
                }}
              />
            </div>
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block dm-caption1 mb-3">
              Anticipated first use date
            </label>
            <input
              type="date"
              name="anticipatedDate"
              value={
                formData.first_use_date
                  ? new Date(formData.first_use_date)
                      ?.toISOString()
                      ?.split("T")[0]
                  : ""
              }
              min={(() => {
                const today = new Date().toISOString()?.split("T")[0];
                if (formData.as_of_date && formData.as_of_date > today) {
                  return formData.as_of_date;
                }
                return today;
              })()}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  first_use_date: e.target.value,
                })
              }
              className="w-full  border border-[#0F7654] px-3 py-2 rounded"
            />
          </div>
          <div className="flex-1">
            <label className="block dm-caption1 mb-3">
              “As Of” date of content
            </label>
            <input
              type="date"
              name="asOfDate"
              value={
                formData.as_of_date
                  ? new Date(formData.as_of_date)?.toISOString()?.split("T")[0]
                  : ""
              }
              max={
                formData.first_use_date ? formData.first_use_date : undefined
              }
              onChange={(e) =>
                setFormData({
                  ...formData,
                  as_of_date: e.target.value,
                })
              }
              className="w-full  border border-[#0F7654] px-3 py-2 rounded"
            />
          </div>
        </div>

        <div>
          <label className="block dm-caption1 mb-3">
            How often the content is updated
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 border border-[#0F7654] rounded-md p-4">
            {DOCUMENT_CONTENT_UPDATE_FREQUENCY_DATA.map((option) => (
              <label key={option} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="updateFrequency"
                  value={option}
                  checked={formData.content_update_freq === option}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      content_update_freq: e.target.value,
                    })
                  }
                />
                {option}
              </label>
            ))}
          </div>
        </div>

        <div className="border border-[#0F7654] rounded-md p-4">
          <label className="block dm-caption1 mb-3">Target audience</label>
          <TargetAudienceDropdown
            value={formData.target_audience}
            onChange={(value) => {
              setFormData({
                ...formData,
                target_audience: value,
              });
            }}
          />
        </div>

        <div className="border border-[#0F7654] rounded-md p-4">
          <label className="block dm-caption1 mb-2 font-medium">
            Product mention
          </label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="Productmention"
                value="Yes"
                checked={formData.productMentionChecked}
                onChange={() => {
                  setFormData({
                    ...formData,
                    productMentionChecked: !formData.productMentionChecked,
                  });
                }}
              />
              Yes
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="Productmention"
                value="No"
                checked={!formData.productMentionChecked}
                onChange={() => {
                  if (formData.productMentionChecked) {
                    setFormData({
                      ...formData,
                      product_mention: [],
                    });
                  }
                  setFormData({
                    ...formData,
                    productMentionChecked: !formData.productMentionChecked,
                  });
                }}
              />
              No
            </label>
          </div>

          {formData.productMentionChecked && (
            <div className="mt-4">
              <ProductMentionDropdown
                value={formData.product_mention}
                onChange={(value) => {
                  setFormData({
                    ...formData,
                    product_mention: value,
                  });
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateProjectSidebar;
