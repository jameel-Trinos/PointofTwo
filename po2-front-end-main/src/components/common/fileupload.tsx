import React, { useState, useRef } from "react";

interface FileUploadCardProps {
  title?: string;
  subtitle?: string;
  title1?: string;
  onFileSelect: (files: FileList) => void;
  className?: string;
}

const FileUploadCard: React.FC<FileUploadCardProps> = ({
  title = "Let’s get your first project going",
  subtitle = "Upload a document to run AI checks, track changes, and collaborate with reviewers",
  title1 = "Upload your first document",
  onFileSelect,
  className = "",
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      // Get the first PDF file only
      const firstPdfFile = Array.from(files).find(
        (file) =>
          file.type === "application/pdf" ||
          file.name.toLowerCase().endsWith(".pdf")
      );

      if (firstPdfFile) {
        // Create a FileList with just the first PDF
        const fileList = {
          0: firstPdfFile,
          length: 1,
          item: (index: number) => (index === 0 ? firstPdfFile : null),
          [Symbol.iterator]: function* () {
            yield firstPdfFile;
          },
        } as FileList;

        onFileSelect(fileList);
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files);
    }
  };

  return (
    <div
      className={`backdrop-blur-xl rounded-lg text-white text-center w-full max-w-4xl bg-cover bg-no-repeat transition-all duration-200 ${
        isDragOver ? "ring-2 ring-white ring-opacity-50 scale-105" : ""
      } ${className}`}
      style={{
        backgroundImage: "url('/Bg2.svg')",
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="flex justify-center mb-2">
        <div className="bg-opacity-20 rounded-md p-2">
          <img
            src="/uploadbutton.svg"
            alt="File Upload Icon"
            className="lg:w-20 lg:h-28 sm:w-24 sm:h-24 mx-auto"
          />
        </div>
      </div>
      <h2 className="text-white afacd-headin1 mb-2">{title}</h2>
      <p className="text-white text-sm font-extralight lg:mb-12 sm:mb-12">
        {subtitle}
        {isDragOver && (
          <span className="block mt-2 text-white font-medium">
            Drop PDF files here
          </span>
        )}
      </p>
      <label
        htmlFor="file-upload"
        className="inline-flex items-center gap-3 px-4 py-1 mt-12 sm:mt-24 rounded-md cursor-pointer text-white backdropBlur"
        style={{
          border: "1px solid #FFFFFF",
          backdropFilter: "blur(11px)",
          WebkitBackdropFilter: "blur(11px)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <input
          id="file-upload"
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFileInputChange}
          accept=".pdf"
        />
        {title1}
        <img src="/Upload.svg" alt="Upload Icon" className="w-5 h-5" />
      </label>
    </div>
  );
};

export default FileUploadCard;
