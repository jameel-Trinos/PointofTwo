const SIDEBAR_DATA = (isReviewer: boolean) => [
  { name: "Home", to: "/", icon: "/icon (2).svg" },
  {
    name: isReviewer ? "All projects" : "My projects",
    to: "/projects",
    icon: "/icon (3).svg",
  },
  { name: "Notifications", to: "", icon: "/icon (4).svg" },
  { name: "Settings", to: "/settings", icon: "/icon (5).svg" },
];

export default SIDEBAR_DATA;
