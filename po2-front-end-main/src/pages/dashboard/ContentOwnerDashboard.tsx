import FileUploadCard from "@/components/common/fileupload";
import DocumentComparisionModal from "@/components/documents/DocumentComparisionModal";
import InfoCard from "@/components/home/InfoCard";
import ProjectCard from "@/components/home/ProjectCard";
import { getUserStats } from "@/lib/services/user.service";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

type Props = {
  name: string;
};

export default function ContentOwnerDashboard({ name }: Props) {
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const { data } = useQuery({
    queryKey: ["user", "stats"],
    queryFn: () =>
      getUserStats({
        role: "owner",
      }),
  });

  const handleFileSelect = (files: FileList) => {
    const file = files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        navigate("/projects/create", {
          state: {
            file: file,
          },
        });
      };
      reader.readAsDataURL(file);
    }
  };

  if (data && data.no_of_projects === 0) {
    return (
      <div className="sm:bg-[url('/home%20(1).svg')] lg:bg-[url('/Frame%202095585764.svg')] bg-cover bg-no-repeat lg:h-full h-[83.2vh] sm:h-full w-full flex items-center justify-center">
        <div className="p-12 text-center">
          <h1 className="text-3xl font-semibold mb-1 dm-heading text-[#050917]">
            Hello{name ? ` ${name}` : ""}, ready to simplify things?
          </h1>
          <p className="text-[#585A64] dm-subheading font-[400] mb-16">
            We'll help make compliance clearer and easier.
          </p>
          <FileUploadCard
            onFileSelect={handleFileSelect}
            className="p-10 min-h-[400px] dm-paragraph"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-49px)] p-2 lg:border-gray-200 lg:shadow overflow-hidden">
      {/* Desktop Layout - Preserved Original */}

      <div className="hidden lg:grid lg:grid-cols-4 gap-4 flex-grow overflow-hidden">
        {/* Left side: columns 1 to 3 */}
        <div className="col-span-3 flex flex-col gap-4 overflow-hidden">
          {/* Welcome Section (~30-35%) */}
          <div
            className="bg-white rounded-xl p-4 flex-shrink-0"
            style={{
              border: "1px solid",
              borderImageSource:
                "linear-gradient(105.62deg, rgba(28, 215, 152, 0.5) 35.02%, rgba(229, 229, 229, 0.5) 73.35%)",
              borderImageSlice: 1,
            }}
          >
            <h2 className="afacad-heading text-2xl font-semibold">
              Welcome back{name ? `, ${name}` : ""}!
            </h2>
            <p className="text-gray-500 text-sm mt-1 mb-4">
              Streamline compliance with us.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <InfoCard
                icon={<img src="/dash3.svg" alt="Icon" className="w-10 h-10" />}
                count={data?.document_in_review || 0}
                label="Documents in review"
              />
              <InfoCard
                icon={<img src="/dash1.svg" alt="Icon" className="w-10 h-10" />}
                count={data?.document_approved || 0}
                label="Documents approved"
              />
              <InfoCard
                icon={<img src="/dash0.svg" alt="Icon" className="w-10 h-10" />}
                count={data?.document_need_action_plan || 0}
                label="Needs action plan"
              />
            </div>
          </div>

          {/* My Projects Section (~65-70%) */}
          <div className="bg-white rounded-xl p-4 shadow-sm border flex flex-col flex-grow overflow-hidden">
            <div className="flex justify-between items-center mb-2">
              <h3 className="afacad-subheading1 text-lg font-semibold">
                My Projects
              </h3>
              <button
                className="dm-button px-4 py-1 rounded-md bg-[#373A45] text-white text-sm"
                onClick={() => navigate("/projects")}
              >
                View all
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 overflow-y-auto auto-rows-min">
              {data?.projects?.map((document) => (
                <div key={document._id} className="h-fit">
                  <ProjectCard
                    title={document?.name || "Untitled Document"}
                    tags={[]}
                    status={null}
                    onClick={() => navigate(`/projects/${document._id}`)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right side: column 4 */}
        <div className="flex flex-col gap-4 overflow-hidden">
          {/* Upload Section (50%) */}
          <div className="rounded-xl bg-white shadow-sm flex-1 flex">
            <FileUploadCard
              title="Want to kickstart a new project?"
              subtitle="Get started by uploading a document"
              title1="Upload a document"
              onFileSelect={handleFileSelect}
              className="p-3 sm:p-4 flex flex-col justify-center w-full"
            />
          </div>

          {/* Version Compare Section (50%) */}
          <div
            className="bg-white p-4 rounded-xl shadow-sm flex flex-col bg-no-repeat bg-right bg-contain border flex-1"
            style={{
              backgroundImage: "url('/dashbg.svg')",
              borderImageSource:
                "linear-gradient(104.08deg, #E7E7E7 -5.39%, #FFFFFF 55.5%, #F1E4E4 116.38%)",
              borderImageSlice: 1,
            }}
          >
            <h3 className="afacad-subheading text-[#373A45] mb-2 text-lg">
              Version comparison made easy
            </h3>
            <p className="dm-caption text-gray-600 text-sm mb-4">
              Review how your documents have evolved across AI-reviewed
              versions, all in one view.
            </p>
            <div className="mt-auto">
              <button
                className="text-white px-2 py-3 rounded-lg w-full text-sm"
                style={{
                  background:
                    "linear-gradient(99.42deg, #268DB1 -71.26%, #1CD798 194%)",
                }}
                onClick={() => setModalOpen(true)}
              >
                Start comparing documents →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tablet Layout */}
      <div className="lg:hidden flex flex-col gap-3 flex-grow overflow-hidden min-h-0">
        {/* First Row - Welcome back card */}
        <div
          className="bg-white rounded-xl p-3 sm:p-4 flex-shrink-0"
          style={{
            border: "1px solid",
            borderImageSource:
              "linear-gradient(105.62deg, rgba(28, 215, 152, 0.5) 35.02%, rgba(229, 229, 229, 0.5) 73.35%)",
            borderImageSlice: 1,
          }}
        >
          <h2 className="text-xl sm:text-2xl font-semibold afacad-heading">
            Welcome back{name ? `, ${name}` : ""}!
          </h2>
          <p className="text-gray-500 text-sm mt-1 mb-4">
            Streamline compliance with us.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-3 gap-3">
            <InfoCard
              icon={<img src="/dash3.svg" alt="Icon" className="w-10 h-10" />}
              count={data?.document_in_review || 0}
              label="Documents in review"
            />
            <InfoCard
              icon={<img src="/dash1.svg" alt="Icon" className="w-10 h-10" />}
              count={data?.document_approved || 0}
              label="Documents approved"
            />
            <InfoCard
              icon={<img src="/dash0.svg" alt="Icon" className="w-10 h-10" />}
              count={data?.document_need_action_plan || 0}
              label="Needs action plan"
            />
          </div>
        </div>

        {/* Second Row - Upload card and Version comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-shrink-0">
          <div className="rounded-xl bg-white shadow-sm flex min-h-[100px]">
            <FileUploadCard
              title="Want to kickstart a new project?"
              subtitle="Get started by uploading a document"
              title1="Upload a document"
              onFileSelect={handleFileSelect}
              className="p-4 sm:p-6 flex flex-col justify-center"
            />
          </div>
          <div
            className="bg-white p-3 sm:p-4 rounded-xl shadow-sm flex flex-col bg-no-repeat bg-right bg-contain border min-h-[200px]"
            style={{
              backgroundImage: "url('/dashbg.svg')",
              borderImageSource:
                "linear-gradient(104.08deg, #E7E7E7 -5.39%, #FFFFFF 55.5%, #F1E4E4 116.38%)",
              borderImageSlice: 1,
            }}
          >
            <h3 className="text-lg sm:text-xl mb-6 ">
              Version comparison made easy
            </h3>
            <p className="text-sm text-gray-600 mb-6 flex-grow">
              Review how your documents have evolved across AI-reviewed
              versions, all in one view.
            </p>
            <div className="mt-auto">
              <button
                className="text-white px-4 py-1.5 rounded-lg w-full"
                style={{
                  background:
                    "linear-gradient(99.42deg, #268DB1 -71.26%, #1CD798 194%)",
                }}
                onClick={() => setModalOpen(true)}
              >
                Start comparing documents →
              </button>
            </div>
          </div>
        </div>

        {/* Third Row - My projects and Latest updates */}
        <div className="flex-grow flex flex-col min-h-0 overflow-hidden">
          <div className="border p-4 rounded-xl bg-white shadow-sm flex flex-col h-full overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center flex-shrink-0 mb-3">
              <h3 className="text-lg font-semibold afacad-subheading1">
                My Projects
              </h3>
              <button
                className="text-sm px-3 py-1 rounded-md bg-[#373A45] text-white"
                onClick={() => navigate("/projects")}
              >
                View all
              </button>
            </div>

            {/* Scrollable Project List - Fixed spacing */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto auto-rows-min min-h-0 flex-1">
              {data?.projects?.map((document) => (
                <div key={document._id} className="h-fit">
                  <ProjectCard
                    title={document?.name || "Untitled Document"}
                    tags={[]}
                    status={null}
                    onClick={() => navigate(`/projects/${document._id}`)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      <DocumentComparisionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
