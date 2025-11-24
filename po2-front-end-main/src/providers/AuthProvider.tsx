import {
  SignedIn,
  SignedOut,
  useSession,
  useUser,
} from "@clerk/clerk-react";
import React, { createContext, useContext } from "react";

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  userRole?: string[];
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isLoading: true,
  userRole: [],
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isSignedIn, isLoaded } = useUser();

  const value: AuthContextType = {
    isAuthenticated: !!isSignedIn,
    isLoading: !isLoaded,
    userRole: [],
  };

  return (
    <AuthContext.Provider value={value}>
      <SignedIn>{children}</SignedIn>
      <SignedOut>{children}</SignedOut>
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
