import { useUser } from "@clerk/clerk-react";
import { getUser } from "@/lib/services/user.service";
import ComplianceReviewerDashboard from "@/pages/dashboard/ComplianceReviewerDashboard";
import ContentOwnerDashboard from "@/pages/dashboard/ContentOwnerDashboard";
import { useQuery } from "@tanstack/react-query";

const DashboardRoute = () => {
  const { user, isLoaded: isClerkLoaded } = useUser();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["user", "me"],
    queryFn: getUser,
  });

  // Get user name from Clerk - prioritize fullName, then firstName + lastName, then firstName only
  const clerkUserName = user?.fullName || 
    (user?.firstName && user?.lastName 
      ? `${user.firstName} ${user.lastName}` 
      : user?.firstName || "");

  if (!isClerkLoaded || isLoading) {
    return <div className="p-5">Loading...</div>;
  }

  if (isError || !data) {
    return <div className="p-5">Error loading!!</div>;
  }

  if (data && data?.roles?.includes("reviewer")) {
    return (
      <div className="w-full h-full">
        <ComplianceReviewerDashboard name={clerkUserName} />
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      <ContentOwnerDashboard name={clerkUserName} />
    </div>
  );
};

export default DashboardRoute;
