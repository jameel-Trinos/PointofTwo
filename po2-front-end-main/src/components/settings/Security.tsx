import { toast } from "sonner";

type LoginCardProps = {
  title: string;
  lastLogin: Date;
  logOut: () => void;
};

const LoginCard = ({ title, lastLogin, logOut }: LoginCardProps) => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full bg-[#F6F8FB] rounded-[12px] p-4 lg:p-6 gap-3 sm:gap-0">
      <div className="flex flex-col w-full sm:w-auto">
        <span className="text-[#373A45] font-[500] dm-subheading2 text-[16px]">
          {title}
        </span>
        <span className="text-[#8C8E94] font-[500] dm-caption text-[14px] mt-1">
          Last login: {lastLogin.toDateString()}
        </span>
      </div>
      <button
        onClick={logOut}
        className="text-[#F6F8FB] font-[500] text-[14px] dm-button cursor-pointer bg-[#585A64] rounded-[8px] px-3 py-2 sm:py-1.5 w-full sm:w-auto text-center whitespace-nowrap shrink-0"
      >
        <span className="block sm:hidden">Log out</span>
        <span className="hidden sm:block">Log out of this device</span>
      </button>
    </div>
  );
};

const Security = () => {
  return (
    <div className="flex flex-col w-full md:mt-0 px-4 sm:px-0">
      <span className="text-[#373A45] afacad-subheading1 font-[500] text-[18px] mt-4 sm:mt-14 lg:mt-1">
        Security
      </span>
      <div className="w-full h-[1px] bg-[#E5E6EA] mt-3 mb-4 md:mt-3 md:mb-4 lg:my-8" />
      <div className="flex flex-col w-full">
        <span className="font-[500] text-[#373A45] dm-subheading2 text-[16px] mb-3">
          Logged in devices
        </span>
        <div className="flex flex-col gap-y-3">
          <LoginCard
            title="Device 1"
            lastLogin={new Date()}
            logOut={() => {
              toast.success("Logged out successfully", {
                description: "You have been logged out of this device.",
                style: { borderBottom: "4px solid #06B1ED" },
              });
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default Security;
