import { SignIn } from "@clerk/clerk-react";
import { Link } from "react-router-dom";

export default function LoginPage() {
  return (
    <div className="w-full min-h-screen md:h-screen md:overflow-hidden flex flex-col lg:flex-row bg-white relative">
      {/* LEFT SIDE */}
      <div className="relative w-full lg:w-2/3 flex items-center justify-center py-8 lg:py-0 order-2 mt-44 h-[100vh] lg:mt-0 lg:order-1 overflow-hidden">
        <div className="absolute inset-2 z-0 mt-10 lg:mt-0 h-full">
          <div
            className="w-full h-full bg-gradient-to-br from-green-100 to-white bg-cover bg-no-repeat"
            style={{ backgroundImage: "url('/Frame 3.svg')" }}
          ></div>
        </div>

        <img
          src="/Ellipse 3.svg"
          alt=""
          className="absolute top-[40%] lg:top-[20%] left-[8%] lg:left-[20%] w-72 md:w-80 lg:w-96 h-auto z-10"
        />
        <img
          src="/Ellipse 2.svg"
          alt=""
          className="absolute bottom-[10%] lg:bottom-[28%] right-[15%] lg:right-[25%] w-28 md:w-32 lg:w-36 h-auto z-10"
        />

        <div
          className="relative top-16 sm:top-24 lg:top-6 z-20 p-4 sm:p-6 lg:p-8 rounded-lg sm:rounded-xl shadow-md max-w-[280px] sm:max-w-sm lg:max-w-md w-[calc(100%-32px)] sm:w-full mx-4 text-center border border-white"
          style={{
            background:
              "linear-gradient(110deg, rgba(255, 255, 255, 0.24) 6.49%, rgba(255, 255, 255, 0.58) 100%)",
            backdropFilter: "blur(5.9px)",
          }}
        >
          <div className="mb-2 sm:mb-3">
            <img
              src="/logo.svg"
              alt="Logo"
              className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 mx-auto"
            />
          </div>
          <h2 className="afacad-heading1 text-[#268DB1] mb-1 sm:mb-2 text-xs sm:text-base lg:text-lg">
            Your all-in-one solution for compliance management.
          </h2>
          <p className="text-[10px] sm:text-sm afacad-paragraph text-[#268DB1] py-2 sm:py-3">
            Streamline reviews, ensure compliance, and mitigate risk with
            AI-powered insights for regulatory content management.
          </p>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="relative w-full lg:w-1/3 flex items-center justify-center py-6 lg:py-0 px-4 order-1 lg:order-2 z-30">
        <div className="w-[calc(100%-32px)] max-w-[280px] md:max-w-md absolute top-1/4 left-1/2 -translate-x-1/2 lg:top-1/2 lg:left-1/4 pt-8 lg:pt-0 lg:-translate-x-1/2 lg:-translate-y-1/2">
          <div className="bg-white rounded-xl p-4 md:p-6 lg:p-8 shadow-md border min-h-[400px] md:min-h-[500px] flex flex-col items-center justify-center">
            <div className="w-full flex flex-col gap-4">
              <SignIn redirectUrl="/" signUpUrl="/signup" />
              <p className="mt-4 text-center text-sm text-gray-600">
                Don&apos;t have an account?{" "}
                <Link
                  to="/signup"
                  className="font-medium text-[#268DB1] hover:underline"
                >
                  Sign up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
