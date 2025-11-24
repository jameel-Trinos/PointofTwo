import { getUser } from "@/lib/services/user.service";
import DocumentVersionDetails from "@/pages/project/DocumentVersionDetails";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";

const ProjectVersionDetailsRoute = () => {
  const { projectID, documentID } = useParams();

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
    return (
      <DocumentVersionDetails
        projectID={projectID!}
        documentID={documentID!}
        role="reviewer"
      />
    );
  }

  return (
    <DocumentVersionDetails
      projectID={projectID!}
      documentID={documentID!}
      role="owner"
    />
  );
};

export default ProjectVersionDetailsRoute;
