import { Spinner } from "../ui/spinner";
import Modal from "./Modal";

type Props = {
  open: boolean;
  onClose: () => void;
  isSubmitting: boolean;
  onSubmit: () => void;
};

const ReleaseModal = ({ open, onClose, isSubmitting, onSubmit }: Props) => {
  return (
    <Modal
      isOpen={open}
      setIsOpen={onClose}
      width="min-w-[250px] max-w-[500px]"
      seperatorVisible={false}
    >
      <div className="p-2">
        {/* Title */}
        <h2 className="dm-subheading-bold text-[#000000] mb-2">
          Are you sure you want to release this document?
        </h2>

        {/* Warning text */}
        <p className="text-sm mb-20 italic dm-caption1">
          You are about to release this document. If it remains unclaimed, you
          can reclaim it at any time. However, if another reviewer picks it up,
          you won’t be able to access it unless they release it.
        </p>

        {/* Buttons */}
        <div className="flex justify-center gap-4 text-[14px]">
          <button
            onClick={onClose}
            className="px-20 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium min-w-[120px]"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            className="px-20 py-1.5 rounded-lg text-white bg-gray-800 hover:bg-gray-900 font-medium min-w-[120px] disabled:opacity-50"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Spinner size="sm" className="bg-white" />
            ) : (
              "Confirm & proceed"
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ReleaseModal;
