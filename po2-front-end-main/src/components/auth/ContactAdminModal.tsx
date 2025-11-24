import { useState, type Dispatch, type SetStateAction } from "react";
import Modal from "../common/Modal";
import gifImage from "/confirm.gif";
import { toast } from "sonner";
interface Props {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}

export default function ContactAdminModal({ open, setOpen }: Props) {
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [message, setMessage] = useState<string>("");
  const [submitted, setSubmitted] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      toast.error("All fields are required!", {
        style: {
          borderBottom: "4px solid #f87171",
        },
      });
      return;
    }
    setSubmitted(true);
    toast.success("Message sent. The support team will get in touch with you shortly!", {
      style: {
        borderBottom: "4px solid #22c55e",
      },
    });

    setTimeout(() => {
      setOpen(false);
      setName("");
      setEmail("");
      setMessage("");
      setSubmitted(false);
    }, 1400);
  };

  return (
    <Modal isOpen={open} setIsOpen={setOpen}>
      <h2 className=" dm-subheading3 text-[#000000] mb-8">
        Please enter details, our support team will reach out to you shortly
      </h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium dm-body  text-[#3A3A3A] mb-3">
            Full name
          </label>
          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-12 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D8AB5]"
          />
        </div>

        <div>
          <label className="block text-sm dm-body font-medium text-[#3A3A3A] mb-3">
            Work e-mail address
          </label>
          <input
            type="email"
            placeholder="Enter your work e-mail address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-12 px-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D8AB5]"
          />
        </div>

        <div>
          <label className="block text-sm dm-body font-medium text-[#3A3A3A] mb-3">
            How can we help you?
          </label>
          <textarea
            rows={4}
            placeholder="Briefly your issue."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-4 py-3 mb-14 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D8AB5] resize-none"
          />
        </div>

        <div className="flex gap-4 pt-2">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-1/2 px-6 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="w-1/2 px-6 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-green-400 text-white hover:opacity-90"
          >
            Submit form
          </button>
        </div>
      </form>
      {submitted && (
        <div className="absolute inset-0 flex flex-col items-center justify-center backdrop-brightness-50 ">
          <img
            src={`${gifImage}?${new Date().getTime()}`}
            alt="Confirmation"
            className="w-32 h-32 mb-4"
          />
          <p className="text-center text-white font-medium">
            The support team will get in touch with you shortly!
          </p>
        </div>
      )}
    </Modal>
  );
}
