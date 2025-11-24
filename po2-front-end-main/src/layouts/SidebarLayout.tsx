import Sidebar from "@/components/common/Sidebar";
import NotificationPanel from "@/components/notification/NotificationPanel";
import SIDEBAR_DATA from "@/data/sidebar";
import { clearTokens } from "@/lib/helper/token";
import { RootContext } from "@/providers/RootProvider";
import { useContext, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { toast } from "sonner";

export default function SidebarLayout() {
  const { notificationPanelOpen, setNotificationPanelOpen } = useContext(RootContext);
  const [selectedMobileIcon, setSelectedMobileIcon] = useState<string | null>(null);

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-gray-100">
      <Sidebar />

      {/* Top bar for mobile */}
      <div className="bg-white border-b border-[#EDEEF1] px-6 py-4 flex items-center justify-between lg:hidden z-[20]">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="Logo" className="w-8 h-8" />
          <h1 className="text-xl font-semibold montserrat-subheading">Power of Two</h1>
        </div>
        <button
          onClick={() => {
            toast.success("Logged out successfully", {
              description: "You have been logged out of this device.",
              style: { borderBottom: "4px solid #06B1ED" },
            });

            clearTokens();

            setTimeout(() => {
              window.history.replaceState([], "", "/login");
              window.location.href = "/login";
            }, 1500);
          }}
          className="flex items-center gap-3 px-3 dm-subheading2 bg-[#EDEEF1] text-gray-500 hover:bg-gray-100 rounded-xl"
        >
          <img
            src="/icon (6).svg"
            alt="Logout icon"
            className="w-5 h-5 filter invert-0 brightness-0"
          />
          <span>Logout</span>
        </button>
      </div>

      {/* Main content */}
      <main className="flex-1 relative overflow-auto lg:my-6 lg:ml-6 z-[10] lg:rounded-l-3xl lg:bg-white">
        <Outlet />
        <NotificationPanel
          isOpen={notificationPanelOpen}
          onClose={() => setNotificationPanelOpen(false)}
        />
      </main>

      {/* Bottom nav for mobile */}
      <div className="bg-white border-t border-[#EDEEF1] px-4 py-2 lg:hidden z-[20]">
        <nav className="flex justify-between items-center">
          {SIDEBAR_DATA(false)
            .filter((link) => link.name !== "Notifications") // ❌ Removed Notifications from bottom nav
            .map((link) => (
              <div key={link.name} className="flex-1 flex justify-center">
                <NavLink
                  to={link.to}
                  onClick={() => {
                    setNotificationPanelOpen(false);
                    setSelectedMobileIcon(link.name);
                  }}
                  className="w-full"
                >
                  {({ isActive: navIsActive }) => {
                    const showActive = navIsActive && !notificationPanelOpen;

                    return (
                      <div
                        className={`relative flex flex-col items-center justify-center gap-1 py-2 text-xs rounded-md w-full`}
                      >
                        {showActive && (
                          <>
                            <div className="absolute inset-0 bg-gradient-to-t from-[#1CD798]/40 to-transparent backdrop-blur-[60px] z-0 rounded-md" />
                            <span className="absolute bottom-1 w-1/4 h-0.5 bg-[#1CD798] rounded-b z-10" />
                          </>
                        )}
                        <div className="relative z-10 flex flex-col items-center">
                          <img
                            src={link.icon}
                            alt={`${link.name} icon`}
                            className="w-8 h-8"
                            style={
                              showActive
                                ? {
                                    filter:
                                      "invert(46%) sepia(98%) saturate(559%) hue-rotate(91deg) brightness(97%) contrast(90%)",
                                  }
                                : { filter: "invert(0%) brightness(0%)" }
                            }
                          />
                          {selectedMobileIcon === link.name && (
                            <span className="dm-button-gradient text-[#04C282] text-[10px] font-semibold">
                              {link.name}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  }}
                </NavLink>
              </div>
            ))}
        </nav>
      </div>
    </div>
  );
}
