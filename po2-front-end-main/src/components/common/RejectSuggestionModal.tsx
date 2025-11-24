import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { REJECT_SUGGESTION_DATA } from "@/data/document";
import { acceptDocumentComplianceCheckByDocumentId } from "@/lib/services/document.service";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import Modal from "./Modal";

interface Props {
  open: boolean;
  close: () => void;
  version_id: string;
  suggestion_id: string;
}

const RejectSuggestionModal = ({
  open,
  close,
  version_id,
  suggestion_id,
}: Props) => {
  const [reason, setReason] = useState<string>("");
  const [selectedTitle, setSelectedTitle] = useState<string>("");

  const { mutate } = useMutation({
    mutationKey: [],
    mutationFn: () =>
      acceptDocumentComplianceCheckByDocumentId({
        version_id: version_id,
        isAccepted: false,
        isRejected: true,
        suggestion_id: suggestion_id,
        rejectionReason: reason,
      }),
    onSuccess: () => {
      toast.success("Suggestion Rejected Successfully!", {
        style: {
          borderBottom: "4px solid #22c55e",
        },
      });
      close();
    },
  });

  const handleValueChange = (value: string) => {
    setReason(value);
    const selectedItem = REJECT_SUGGESTION_DATA.find(
      (item) => item.title + " " + item.subtext === value
    );
    setSelectedTitle(selectedItem?.title || "");
  };

  return (
    <Modal
      isOpen={open}
      setIsOpen={close}
      width="min-w-[480px]"
      height="min-h-[600px]"
    >
      <div className="flex flex-col h-full">
        <div className="flex-shrink-0 mb-6">
          <h2 className="dm-subheading-bold mb-1">Support better insights</h2>
          <h2 className="dm-subheading2 mb-3">
            What's your reason for dismissing this suggestion?
          </h2>
        </div>

        <div className="flex-1 mb-6">
          <label className="block text-sm font-medium mb-2">
            Choose reason*
          </label>
          <Select value={reason} onValueChange={handleValueChange}>
            <SelectTrigger className="w-full h-16 px-3">
              <SelectValue
                placeholder="Select reason"
                className="text-[#8C8E94] border border-[#B2B3B7] text-[14px] font-[500]"
              >
                {selectedTitle && (
                  <div className="flex flex-col justify-center h-full">
                    <span className="text-[#000] text-[14px] font-[500]">
                      {selectedTitle}
                    </span>
                  </div>
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {REJECT_SUGGESTION_DATA?.map((item) => (
                <SelectItem
                  key={item.title}
                  value={item.title + " " + item.subtext}
                  className="w-full h-16 px-3"
                >
                  <div className="flex flex-col justify-center gap-y-1 w-full h-full">
                    <p className="text-[#000] text-[14px] font-[500]">
                      {item.title}
                    </p>
                    {item.subtext.length !== 0 && (
                      <p className="italic text-[#8C8E94] text-[12px] font-[400]">
                        ({item.subtext})
                      </p>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedTitle === "Other" && (
            <div className="w-full mt-4">
              <textarea
                placeholder="Please specify your reason..."
                className="w-full p-3 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />
            </div>
          )}
        </div>

        <div className="flex justify-between gap-3 w-full flex-shrink-0 mt-96">
          <button
            onClick={close}
            className="px-5 py-2 rounded-xl border border-gray-300 dm-button text-gray-700 hover:bg-gray-100 w-full"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              mutate();
            }}
            disabled={!reason}
            className={`px-5 py-2 rounded-xl text-white w-full dm-button transition-colors ${
              reason
                ? "bg-gray-800 hover:bg-gray-900"
                : "bg-gray-800 cursor-not-allowed"
            }`}
          >
            Reject suggestion
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default RejectSuggestionModal;
