import ProjectCardcr from "@/components/home/ProjectCardcr";
import { getUserStats } from "@/lib/services/user.service";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import InfoCardcr from "../../components/home/infoCardCR";
import ProjectCard from "../../components/home/ProjectCard";

type Props = {
  name: string;
};

export default function ComplianceReviewerDashboard({ name }: Props) {
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ["user", "stats"],
    queryFn: () =>
      getUserStats({
        role: "reviewer",
      }),
  });

  return (
    <div className="h-full md:h-full lg:h-[calc(100vh-49px)] flex flex-col p-2 md:p-4 lg:p-4 bg-white lg:rounded-l-4xl shadow">
      {/* MOBILE VIEW */}
      <div className="block md:hidden">
        {/* Welcome Card */}
        <div
          className="bg-white rounded-xl p-4 mb-4"
          style={{
            border: "1px solid",
            borderImageSource:
              "linear-gradient(105.62deg, rgba(28, 215, 152, 0.5) 35.02%, rgba(229, 229, 229, 0.5) 73.35%)",
            borderImageSlice: 1,
          }}
        >
          <h2 className="text-xl font-semibold afacad-heading">
            Welcome back{name ? `, ${name}` : ""}!
          </h2>
          <p className="text-[#757575] text-sm mt-1 mb-4">
            Streamline compliance with us.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <InfoCardcr
              icon={<img src="/cr/dash3.svg" alt="Icon" className="w-8 h-8" />}
              count={data?.document_in_compliance_review || 0}
              label="In Compliance Review"
            />
            <InfoCardcr
              icon={<img src="/cr/dash2.svg" alt="Icon" className="w-8 h-8" />}
              count={data?.document_not_approved || 0}
              label="Not Approved (Sent Back)"
            />
            <InfoCardcr
              icon={<img src="/dash3.svg" alt="Icon" className="w-8 h-8" />}
              count={data?.no_of_unassigned_projects || 0}
              label="Unassigned Projects"
            />
          </div>
        </div>

        {/* My Projects */}
        <div className="bg-white border rounded-xl p-4 mb-4 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold afacad-subheading1">
              My projects
            </h3>
            <button
              className="dm-button px-3 py-1 rounded dm-button bg-gray-900 text-white"
              onClick={() => navigate("/projects")}
            >
              View all
            </button>
          </div>
          <div className="space-y-3 overflow-y-scroll">
            <ProjectCard
              title="Global Equity Fund Black Rock"
              tags={["Advertising"]}
              status="in_compliance_review"
            />
            <ProjectCard
              title="Health Sci Opportunities Fund Black Rock"
              tags={["Advertising", "Brochure"]}
              status="in_compliance_review"
            />
          </div>
        </div>

        {/* Unassigned Projects */}
        <div className="bg-white border rounded-xl p-4 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Unassigned projects</h3>
            <button
              className="text-sm px-3 py-1 dm-button rounded bg-gray-900 text-white"
              onClick={() => navigate("/projects")}
            >
              View all
            </button>
          </div>
          <div className="space-y-3 overflow-y-scroll">
            {data?.unassigned_documents.map((document) => (
              <ProjectCardcr
                key={document._id}
                title={document.name}
                tags={["Advertising"]}
                showViewBtn={true}
                onClick={() =>
                  navigate(`/projects/${document._id}?type=unclaimed`)
                }
                status={null}
              />
            ))}
          </div>
        </div>
      </div>

      {/* TABLET VIEW */}
      <div className="hidden md:block lg:hidden h-full flex-col">
        <div className="flex flex-col space-y-2 h-full min-h-0">
          {/* 1. Welcome Section */}
          <div
            className="bg-white rounded-xl p-4 border"
            style={{
              borderImage:
                "linear-gradient(105.62deg, rgba(28, 215, 152, 0.5) 35.02%, rgba(229, 229, 229, 0.5) 73.35%) 1",
              borderStyle: "solid",
              borderWidth: "1px",
              borderRadius: "12px",
            }}
          >
            <h2 className="text-2xl font-semibold afacad-heading dm-heading1 ">
              Welcome back{name ? `, ${name}` : ""}!
            </h2>
            <p className="text-[#757575] text-md mt-0 dm-subheading2 mb-4">
              Streamline compliance with us.
            </p>
            <div className="grid grid-cols-3 gap-4">
              <InfoCardcr
                icon={
                  <img src="/cr/dash3.svg" alt="Icon" className="w-10 h-10" />
                }
                count={data?.document_in_compliance_review || 0}
                label="In Compliance Review"
              />
              <InfoCardcr
                icon={
                  <img src="/cr/dash2.svg" alt="Icon" className="w-10 h-10" />
                }
                count={data?.document_not_approved || 0}
                label="Not Approved (Sent Back)"
              />
              <InfoCardcr
                icon={<img src="/dash3.svg" alt="Icon" className="w-10 h-10" />}
                count={data?.no_of_unassigned_projects || 0}
                label="Unassigned Projects"
              />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2 flex-1  min-h-0 overflow-hidden">
            {/* Left Column - My Projects and Unassigned Projects */}
            <div className="col-span-4 flex flex-row space-x-2">
              {/* My Projects */}
              <div className="flex flex-col border p-4 rounded-xl bg-white shadow-sm flex-1 min-h-0">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="afacad-subhead">My projects</h3>
                  <button
                    className="text-sm px-3 py-1 dm-button rounded bg-gray-900 text-white"
                    onClick={() => navigate("/projects")}
                  >
                    View all
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4 overflow-y-scroll flex-grow">
                  {data?.assigned_documents.map((project) => (
                    <ProjectCard
                      title={project.name}
                      key={project._id}
                      tags={[]}
                      status={null}
                      onClick={() =>
                        navigate(`/projects/${project._id}?type=your`)
                      }
                    />
                  ))}
                </div>
              </div>

              {/* Unassigned Projects */}
              <div className="flex flex-col border p-4 rounded-xl bg-white shadow-sm flex-1 min-h-0">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="afacad-subhead">Unassigned projects</h3>
                  <button
                    className="text-sm px-3 py-1 rounded bg-gray-900 text-white"
                    onClick={() => navigate("/projects")}
                  >
                    View all
                  </button>
                </div>
                <div className="grid grid-cols-2 dm-button gap-4 overflow-y-scroll flex-grow">
                  {data?.unassigned_documents.map((project) => (
                    <ProjectCardcr
                      title={project.name}
                      key={project._id}
                      tags={[]}
                      status={null}
                      onClick={() =>
                        navigate(`/projects/${project._id}?type=unclaimed`)
                      }
                      showViewBtn={true}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LAPTOP / DESKTOP VIEW */}
      <div className="hidden lg:flex lg:flex-col lg:h-full lg:min-h-0 gap-4 md:gap-2">
        {/* Welcome Section */}
        <div
          className="bg-white rounded-xl p-3 md:p-4 lg:p-5 flex-shrink-0"
          style={{
            border: "1px solid",
            borderImageSource:
              "linear-gradient(105.62deg, rgba(28, 215, 152, 0.5) 35.02%, rgba(229, 229, 229, 0.5) 73.35%)",
            borderImageSlice: 1,
          }}
        >
          <h2 className="text-xl md:text-2xl lg:text-4xl afacad-heading font-semibold">
            Welcome back{name ? `, ${name}` : ""}!
          </h2>
          <p className="text-[#757575] text-sm md:text-md mt-1 md:mt-2 mb-3 md:mb-4 lg:mb-6">
            Streamline compliance with us.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
            <InfoCardcr
              icon={
                <img
                  src="/cr/dash3.svg"
                  alt="Icon"
                  className="w-8 h-8 md:w-12 md:h-12"
                />
              }
              count={data?.document_in_compliance_review || 0}
              label="In Compliance Review"
            />
            <InfoCardcr
              icon={
                <img
                  src="/cr/dash2.svg"
                  alt="Icon"
                  className="w-8 h-8 md:w-12 md:h-12"
                />
              }
              count={data?.document_not_approved || 0}
              label="Not Approved (Sent Back)"
            />
            <InfoCardcr
              icon={
                <img
                  src="/dash3.svg"
                  alt="Icon"
                  className="w-8 h-8 md:w-12 md:h-12"
                />
              }
              count={data?.no_of_unassigned_projects || 0}
              label="Unassigned Projects"
            />
          </div>
        </div>

        {/* Projects Section - Fixed Height with Scrollable Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-2 flex-1 min-h-0">
          {/* My Projects */}
          <div className="flex flex-col border rounded-xl bg-white shadow-sm h-full min-h-0">
            <div className="flex justify-between items-center p-3 md:p-4 pb-2 flex-shrink-0">
              <h3 className="afacad-subheading1">My projects</h3>
              <button
                className="text-xs md:text-sm px-2 dm-button md:px-3 py-1 rounded bg-gray-900 text-white"
                onClick={() => navigate("/projects")}
              >
                View all
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-scroll p-3 md:p-4 pt-2">
              <div className="grid grid-cols-2 gap-3 md:gap-4">
                {data?.assigned_documents.map((project) => (
                  <ProjectCard
                    title={project.name}
                    key={project._id}
                    tags={[]}
                    status={null}
                    onClick={() =>
                      navigate(`/projects/${project._id}?type=your`)
                    }
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Unassigned Projects */}
          <div className="flex flex-col border rounded-xl bg-white shadow-sm h-full min-h-0">
            <div className="flex justify-between items-center p-3 md:p-4 pb-2 flex-shrink-0">
              <h3 className=" afacad-subheading1">Unassigned projects</h3>
              <button
                className="text-xs md:text-sm px-2 md:px-3 dm-button py-1 rounded bg-gray-900 text-white"
                onClick={() => navigate("/projects")}
              >
                View all
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-scroll p-3 md:p-4 pt-2">
              <div className="grid grid-cols-2 gap-3 md:gap-4">
                {data?.unassigned_documents.map((project) => (
                  <ProjectCardcr
                    title={project.name}
                    key={project._id}
                    tags={[]}
                    status={null}
                    onClick={() =>
                      navigate(`/projects/${project._id}?type=unclaimed`)
                    }
                    showViewBtn={true}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
