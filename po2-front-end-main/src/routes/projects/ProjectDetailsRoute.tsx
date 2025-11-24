import { getUser } from "@/lib/services/user.service";
import ProjectDetails from "@/pages/project/ProjectDetails";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";

const ProjectDetailsRoute = () => {
  const { projectID } = useParams();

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
    return <ProjectDetails projectID={projectID!} role="reviewer" />;
  }

  return <ProjectDetails projectID={projectID!} role="owner" />;
};

export default ProjectDetailsRoute;
