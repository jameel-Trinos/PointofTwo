import { getUser } from "@/lib/services/user.service";
import ComplianceReviewerProjects from "@/pages/project/ComplianceReviewerProjects";
import ContentOwnerProjects from "@/pages/project/ContentOwnerProjects";
import { useQuery } from "@tanstack/react-query";

const ProjectsRoute = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["user", "me"],
    queryFn: getUser,
  });

  if (isLoading) {
    return <div className="p-5">Loading...</div>;
  }

  if (isError || !data) {
    return <div className="p-5">Error loading!!</div>;
  }

  if (data && data?.roles?.includes("reviewer")) {
    return <ComplianceReviewerProjects />;
  }

  return <ContentOwnerProjects />;
};

export default ProjectsRoute;
