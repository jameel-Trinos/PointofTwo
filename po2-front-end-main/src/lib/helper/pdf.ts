export const downloadPdfFromGcp = async (
  gcpUrl: string,
  filename?: string
): Promise<void> => {
  try {
    // Validate that the URL is a valid GCP URL
    if (!isValidGcpUrl(gcpUrl)) {
      throw new Error("Invalid GCP URL provided");
    }

    // Show loading state (optional)
    console.log("Starting download...");

    // Fetch the PDF file
    const response = await fetch(gcpUrl, {
      method: "GET",
      headers: {
        Accept: "application/pdf",
      },
    });

    if (!response.ok) {
      throw new Error(
        `Failed to fetch PDF: ${response.status} ${response.statusText}`
      );
    }

    // Get the blob data
    const blob = await response.blob();

    // Verify it's a PDF
    if (
      blob.type !== "application/pdf" &&
      !gcpUrl.toLowerCase().includes(".pdf")
    ) {
      console.warn("Warning: File may not be a PDF");
    }

    // Generate filename if not provided
    const downloadFilename =
      filename || extractFilenameFromUrl(gcpUrl) || "downloaded-file.pdf";

    // Create download link and trigger download
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = downloadFilename;

    // Append to body, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Clean up the object URL
    window.URL.revokeObjectURL(url);

    console.log(`PDF downloaded successfully: ${downloadFilename}`);
  } catch (error) {
    console.error("Error downloading PDF:", error);
    throw error;
  }
};

const isValidGcpUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url);

    // Check for common GCP storage patterns
    const validGcpPatterns = [
      "storage.googleapis.com",
      "storage.cloud.google.com",
      ".googleusercontent.com",
      "firebasestorage.googleapis.com",
    ];

    return validGcpPatterns.some((pattern) =>
      urlObj.hostname.includes(pattern)
    );
  } catch {
    return false;
  }
};

const extractFilenameFromUrl = (url: string): string | null => {
  try {
    const urlObj = new URL(url);
    const pathname = urlObj.pathname;
    const filename = pathname.split("/").pop();

    if (filename && filename.includes(".")) {
      return filename;
    }

    // If no extension, add .pdf
    return filename ? `${filename}.pdf` : null;
  } catch {
    return null;
  }
};
