import SidebarLayout from "@/layouts/SidebarLayout";
import Comparison from "@/pages/documents/Comparision";
import ComplianceResultPage from "@/pages/documents/ComplianceResultPage";
import ReviewPage from "@/pages/documents/ReviewPage";
import { AuthProvider } from "@/providers/AuthProvider";
import RootProvider from "@/providers/RootProvider";
import DashboardRoute from "@/routes/dashboard/DashboardRoute";
import { ProtectedRoute, PublicRoute } from "@/routes/RouteSpecifier";
import { ClerkProvider } from "@clerk/clerk-react";
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import CreateProject from "./pages/project/CreateProject";
import LoginRoute from "./routes/auth/LoginRoute";
import SignUpRoute from "./routes/auth/SignUpRoute";
import ProjectDetailsRoute from "./routes/projects/ProjectDetailsRoute";
import ProjectsRoute from "./routes/projects/ProjectsRoute";
import ProjectVersionDetailsRoute from "./routes/projects/ProjectVersionDetailsRoute";
import SettingsRoute from "./routes/settings/SettingsRoute";
import ComplianceReviewPage from "./pages/documents/ComplianceReviewPage";
import DocumentVersionDetailsUnderAICompliance from "./pages/project/DocumentVersionDetailsUnderAICompliance";

const App = () => {
  return (
    <RootProvider>
      <ClerkProvider
        publishableKey={
          import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined
        }
        frontendApi="gorgeous-reptile-1.clerk.accounts.dev"
      >
        <AuthProvider>
          <Router>
            <Routes>
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <LoginRoute />
                  </PublicRoute>
                }
              />
              <Route
                path="/signup"
                element={
                  <PublicRoute>
                    <SignUpRoute />
                  </PublicRoute>
                }
              />
              <Route
                path="/projects/create"
                element={
                  <ProtectedRoute>
                    <CreateProject />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/projects/:projectID/document/:documentID/version/:versionID/compliance-result"
                element={<ComplianceResultPage />}
              />
              <Route
                path="/projects/:projectID/document/:documentID/compare/:compareID"
                element={
                  <ProtectedRoute>
                    <Comparison />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/projects/:projectID/document/:documentID/version/:versionID/:type/review"
                element={
                  <ProtectedRoute>
                    <ReviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/projects/:projectID/document/:documentID/version/:versionID/review/cr"
                element={
                  <ProtectedRoute>
                    <ComplianceReviewPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <SidebarLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardRoute />} />
                <Route path="projects" element={<ProjectsRoute />} />
                <Route
                  path="projects/:projectID"
                  element={<ProjectDetailsRoute />}
                />
                <Route
                  path="projects/:projectID/document/:documentID"
                  element={<ProjectVersionDetailsRoute />}
                />
                <Route
                  path="projects/:projectID/document/:documentID/ai-review"
                  element={<DocumentVersionDetailsUnderAICompliance />}
                />
                <Route path="settings" element={<SettingsRoute />} />
              </Route>
            </Routes>
          </Router>
        </AuthProvider>
      </ClerkProvider>
    </RootProvider>
  );
};

export default App;
