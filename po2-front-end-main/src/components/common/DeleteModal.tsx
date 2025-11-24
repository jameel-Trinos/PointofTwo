import { Spinner } from "../ui/spinner";
import Modal from "./Modal";

type Props = {
  open: boolean;
  onClose: () => void;
  isDeleting: boolean;
  onDelete: () => void;
  title: string; // Title passed from parent component
};

const DeleteModal = ({ open, onClose, isDeleting, onDelete, title }: Props) => {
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
          Are you sure you want to delete "{title}"?
        </h2>

        {/* Warning text */}
        <p className="text-sm mb-20 italic dm-caption1">
          <span className="text-red-700 pr-2">*</span>This is an irreversible
          action.
        </p>

        {/* Buttons */}
        <div className="flex justify-center gap-4">
          <button
            onClick={onClose}
            className="px-20 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium min-w-[120px]"
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            onClick={onDelete}
            className="px-20 py-2 rounded-lg text-white bg-gray-800 hover:bg-gray-900 font-medium min-w-[120px] disabled:opacity-50"
            disabled={isDeleting}
          >
            {isDeleting ? <Spinner size="sm" className="bg-white" /> : "Delete"}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default DeleteModal;
