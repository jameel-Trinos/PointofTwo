import { useState } from "react";
import { X } from "lucide-react";

const Chatbox: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* <button
        onClick={() => setIsOpen(true)}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Open Sidebar
      </button> */}

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Panel */}
      <div
        className={`fixed top-4 bottom-4 right-4 w-full max-w-md bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out rounded-lg overflow-hidden ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Chat with AI</h2>
          <button onClick={() => setIsOpen(false)} aria-label="Close sidebar">
            <X className="w-6 h-6 text-gray-600 hover:text-red-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4 overflow-y-auto h-[calc(100%-4rem)] pb-24">
          {/* Info Box */}
          <div className="bg-[#E7F9FF] p-4 rounded-md  relative">
            <div className="flex justify-between items-start">
              <div className="text-sm font-semibold text-blue-800">
                Header & date reference
              </div>
              <span className="text-xs text-white bg-[#0D8AB5] border border-[#0D8AB5] rounded-full px-2 py-0.5">
                In discussion
              </span>
            </div>
            <p className="text-sm text-gray-700 mt-2">
              → The document’s primary effective date reference on page 1 is
              displayed as a placeholder "As of XX/XX/XXXX". This fails to
              provide the necessary context for the timeliness and relevance of
              the data presented throughout the fact sheet.
            </p>
          </div>

          {/* User Message */}
          <div className="flex justify-end">
            <div className="bg-gray-800 text-white p-3 rounded-lg max-w-xs text-sm">
              Tell me why..
              <div className="text-right text-white text-xs mt-1">
                2 min ago
              </div>
            </div>
          </div>

          {/* AI Response */}
          <div className="relative max-w-xs">
            {/* AI Response */}
            <div className="bg-gray-100 p-3 rounded-lg text-sm">
              This is suggested because it may violate SEC Marketing Rule
              206(4)-1(a). Omitting the effective date could be considered
              misleading.
              <div className="text-right text-gray-600 text-xs mt-1">
                2 min ago
              </div>
            </div>

            {/* Final Prompt */}
            <div className="bg-gray-100 p-3 mt-4 rounded-lg text-sm">
              Is there anything else you'd like help with?
              <div className="text-right text-gray-600 text-xs mt-1">
                2 min ago
              </div>
            </div>
          </div>

          {/* Final Prompt */}
        </div>
        {/* Bottom Input Bar */}
        <div className="absolute bottom-0 left-0 right-0  bg-white px-4 py-3">
          <div className="flex items-center gap-2 rounded-full px-4 py-1 border border-[#B2B3B7]">
            <button className="text-gray-500 hover:text-gray-700">
              {/* Paperclip Icon (attachment) */}
              <img
                src="/icon (25).svg"
                alt="Attachment"
                className="w-5 h-5" />
            </button>

            <input
              type="text"
              placeholder="Write a message"
              className="flex-1 bg-transparent outline-none text-sm placeholder-gray-500"
            />

            <button className="bg-[#01D1C1] hover:bg-[#00bfae] text-white p-2 rounded-full shadow-md">
              {/* Up arrow icon */}
              <img
                src="/Vector (2).svg"
                alt="Attachment"
                className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Chatbox;
