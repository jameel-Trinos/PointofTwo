import { useState, type Dispatch, type SetStateAction } from "react";
import Modal from "./Modal";
import { useMutation, useQuery } from "@tanstack/react-query";
import { getReviewers } from "@/lib/services/user.service";
import {
  assignForReview,
  sendFileToOwner,
} from "@/lib/services/document.service";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate, useParams } from "react-router-dom";
import { Spinner } from "../ui/spinner";

interface Props {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  type: string;
  document_id: string;
}

const ForwardFileModal = ({ open, setOpen, type, document_id }: Props) => {
  const navigate = useNavigate();
  const { documentID } = useParams();
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [comments, setComments] = useState<string>("");

  const { data } = useQuery({
    queryKey: ["user", "reviewers"],
    queryFn: getReviewers,
  });

  const { mutate, isPending } = useMutation({
    mutationKey: ["review", "file", "reviewer"],
    mutationFn: assignForReview,
    onSuccess: () => {
      const name = data?.reviewers?.find(
        (rev) => rev._id == selectedUser
      )?.name;
      toast.success(`Forwarded file to ${type}!`, {
        description: `Document forwarded to ${name} for review.`,
        icon: <img src="/icon (28).svg" alt="Success" className="w-7 h-7" />,
        style: {
          borderBottom: "4px solid #22c55e",
        },
      });
      setSelectedUser("");
      setComments("");
      setOpen(false);
      navigate("/projects");
    },
    onError: (err) => {
      toast.error("Error sending file to reviewer: " + err.message, {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
    },
  });

  const { mutate: ReturnFile, isPaused: isReturningFile } = useMutation({
    mutationKey: ["review", "file", "owner"],
    mutationFn: (approve: boolean) =>
      sendFileToOwner({
        documentID: documentID!,
        approve,
        comment: comments,
      }),
    onSuccess: () => {
      toast.success("Returned File to a Content Owner!", {
        description: `Document returned to content owner for changes.`,
        icon: <img src="/icon (28).svg" alt="Success" className="w-7 h-7" />,
        style: {
          borderBottom: "4px solid #22c55e",
        },
      });
      setSelectedUser("");
      setComments("");
      setOpen(false);
      navigate("/projects");
    },
    onError: (err) => {
      toast.error("Error returning file to owner : " + err.message, {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
    },
  });

  const handleSubmit = () => {
    if (type == "Content Owner") {
      ReturnFile(false);
      return;
    }

    if (!selectedUser) {
      toast.error("Please select a reviewer.", {
        style: {
          borderBottom: "4px solid #ef4444",
        },
      });
      return;
    }

    mutate({
      document_id: document_id,
      reviewer_id: selectedUser,
      comment: comments,
    });
  };

  return (
    <Modal isOpen={open} setIsOpen={setOpen} width="min-w-[480px]">
      <h2 className="text-lg font-semibold mb-4">
        {type == "Content Owner"
          ? "Why are you sending this back?"
          : `Forwarding file to a ${type}`}
      </h2>
      {type == "Content Owner" && (
        <p className="text-sm text-gray-600 mb-1">
          Your comments will guide the content owner in making the right
          changes.
        </p>
      )}
      {type != "Content Owner" && (
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">
            Who should review this file?
          </label>
          <Select
            value={
              data?.reviewers?.find((user) => user._id === selectedUser)?._id ||
              ""
            }
            onValueChange={(value) => {
              setSelectedUser(value);
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select reviewer" />
            </SelectTrigger>
            <SelectContent>
              {data &&
                data?.reviewers.map((user) => (
                  <SelectItem key={user._id} value={user._id}>
                    {user.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">
          Add comments (optional)
        </label>
        <textarea
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          placeholder="Share any notes or additional context"
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>

      <div className="flex justify-end gap-3">
        <button
          onClick={() => {
            if (type == "Content Owner") {
              ReturnFile(true);
            } else setOpen(false);
          }}
          className="px-5 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100"
        >
          {type == "Content Owner" ? (
            isReturningFile ? (
              <Spinner size="sm" className="bg-white" />
            ) : (
              "Mark as done"
            )
          ) : (
            "Cancel"
          )}
        </button>
        <button
          onClick={handleSubmit}
          className="px-5 py-2 rounded text-white bg-gray-800 hover:bg-gray-900"
        >
          {type == "Content Owner" ? (
            isReturningFile ? (
              <Spinner size="sm" className="bg-white" />
            ) : (
              "Return for revisions"
            )
          ) : isPending ? (
            <Spinner size="sm" className="bg-white" />
          ) : (
            "Submit"
          )}
        </button>
      </div>
    </Modal>
  );
};

export default ForwardFileModal;
