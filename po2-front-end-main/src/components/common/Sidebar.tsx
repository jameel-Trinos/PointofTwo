import SIDEBAR_DATA from "@/data/sidebar";
import { clearTokens } from "@/lib/helper/token";
import { RootContext } from "@/providers/RootProvider";
import { useClerk } from "@clerk/clerk-react";
import { useContext, useState } from "react";
import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const { setNotificationPanelOpen } = useContext(RootContext);
  const [isReviewer] = useState(false);
  const { signOut } = useClerk();

  const handleLogout = () => {
    // Clear any locally stored tokens used by the app
    clearTokens();
    // Sign out from Clerk and redirect to the login page
    signOut({ redirectUrl: "/login" });
  };

  return (
    <div className="hidden lg:flex md:hidden sm:hidden w-[20%] min-w-[72px] sm:min-w-[200px] md:min-w-[220px] flex-col justify-between py-6 bg-gray-100">
      <div className="bg-white rounded-r-3xl h-full w-full flex flex-col justify-between py-6 px-4 sm:px-6 shadow-md">
        {/* Logo */}
        <div>
          <div className="mb-8 flex items-center justify-center gap-2 md:gap-3">
            <img
              src="/logo.svg"
              alt="Logo"
              className="w-8 h-8 md:w-10 md:h-10"
            />
            <h1 className="text-base md:text-xl font-semibold montserrat-heading hidden sm:block">
              Power of Two
            </h1>
          </div>

          {/* Navigation - Notifications removed */}
          <nav className="flex flex-col gap-1 md:gap-2">
            {SIDEBAR_DATA(isReviewer)
              .filter((link) => link.name !== "Notifications")
              .map((link) => (
                <NavLink
                  key={link.name}
                  to={link.to}
                  onClick={() => setNotificationPanelOpen(false)}
                >
                  {({ isActive }) => {
                    const showActive = isActive;

                    return (
                      <div
                        className={`relative flex items-center gap-2 md:gap-3 px-2 py-3 md:px-3 md:py-3 text-sm rounded-md justify-center sm:justify-start ${
                          showActive
                            ? "text-cyan-800 font-medium dm-subheading2"
                            : "text-gray-700 hover:bg-white"
                        }`}
                      >
                        {showActive && (
                          <>
                            <div className="absolute left-0 top-0 h-full w-[50px] md:w-[60px] rounded-xl bg-gradient-to-r from-[#1CD798]/40 to-transparent backdrop-blur-[90px] z-0" />
                            <span className="absolute right-0 top-1/2 transform -translate-y-1/2 w-1 h-5 md:h-6 bg-[#1CD798] rounded-3xl" />
                          </>
                        )}

                        <div className="relative z-10 flex items-center gap-2 md:gap-3">
                          <img
                            src={link.icon}
                            alt={`${link.name} icon`}
                            className="w-5 h-5 md:w-6 md:h-6"
                            style={
                              showActive
                                ? {
                                    filter:
                                      "invert(46%) sepia(98%) saturate(559%) hue-rotate(91deg) brightness(97%) contrast(90%)",
                                  }
                                : { filter: "invert(0%) brightness(0%)" }
                            }
                          />
                          <span className="hidden sm:inline">
                            {link.name}
                          </span>
                        </div>
                      </div>
                    );
                  }}
                </NavLink>
              ))}
          </nav>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="mt-4 flex items-center gap-2 md:gap-3 px-2 md:px-4 py-2 dm-subheading2 text-gray-500 hover:bg-gray-100 rounded-md justify-center sm:justify-start"
        >
          <img
            src="/icon (6).svg"
            alt="Logout icon"
            className="w-5 h-5 filter invert-0 brightness-0"
          />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </div>
  );
}
