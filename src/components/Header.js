import React, { useState } from "react";
import CustomAlert from "@/components/CustomAlert"
import Link from "next/link";

const links = {
  MCIP: "play.redoxforge.com",
  discord: "https://discord.gg/cx89J2VaXA",
};

const Header = () => {
  const [isCopyHovered, setIsCopyHovered] = useState(false);
  const [isWebsiteHovered, setIsWebsiteHovered] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);

  const closeAlert = () => {
    setAlertVisible(false);
  };

  return (
    <>
      <CustomAlert
        title="IP Copied!"
        message="Now go join the server!"
        show={alertVisible}
        onClose={closeAlert}
      />
      <div
        className="container z-10 mx-auto flex justify-between items-center relative overflow-hidden"
        style={{ height: "22.5rem" }}
      >
        {/* Copy IP Button */}
        <div className="absolute lg:relative bottom-0 left-0 z-40">
          <div className="container flex flex-col items-center justify-center">
            <Link
              href="/how-to-join"
              prefetch={false}
              onMouseEnter={() => setIsCopyHovered(true)}
              onMouseLeave={() => setIsCopyHovered(false)}
              className="relative flex items-center justify-center text-text-color dark:text-dark-text-color hover:text-light-text dark:hover:text-dark-light-text py-2 px-4 rounded-lg focus:outline-none"
            >
              <div className="hidden lg:block">
                <h1 className="text-2xl font-bold text-primary-color dark:text-dark-primary-color text-right">
                  Join Now
                </h1>
                <div className="relative whitespace-nowrap text-sm text-theme-color h-5 w-60 transition-all duration-300 overflow-hidden flex items-center justify-center">
                  <span
                    className={`${isCopyHovered ? "-translate-y-full" : "translate-y-0"
                      } font-bold absolute bottom-0 right-0 transform transition-transform duration-300`}
                  >
                    {links?.MCIP?.toLocaleUpperCase()}
                  </span>
                  <span
                    className={`${isCopyHovered ? "translate-y-0" : "-translate-y-full"
                      } font-bold absolute bottom-0 right-0 transform transition-transform duration-300`}
                  >
                    CLICK TO LEARN HOW TO JOIN
                  </span>
                </div>
              </div>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-8 h-8 lg:w-12 lg:h-12 lg:ml-2"
              >
                <path
                  d="M20.3873 7.1575L11.9999 12L3.60913 7.14978"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 12V21"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M11 2.57735C11.6188 2.22008 12.3812 2.22008 13 2.57735L19.6603 6.42265C20.2791 6.77992 20.6603 7.44017 20.6603 8.1547V15.8453C20.6603 16.5598 20.2791 17.2201 19.6603 17.5774L13 21.4226C12.3812 21.7799 11.6188 21.7799 11 21.4226L4.33975 17.5774C3.72094 17.2201 3.33975 16.5598 3.33975 15.8453V8.1547C3.33975 7.44017 3.72094 6.77992 4.33975 6.42265L11 2.57735Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>
        </div>

        {/* Logo */}
        <div className="container flex flex-col items-center justify-center w-full h-full">
          <div className="">
            <div
              className="logo-animation"
              style={{
                backgroundImage: "url(/Logo.png)",
                backgroundRepeat: "no-repeat",
                backgroundSize: "contain",
                backgroundPosition: "center",
                width: "23.438rem",
                height: "21.875rem",
              }}
            />
          </div>
        </div>

        {/* Discord */}
        <div className="absolute lg:relative bottom-0 right-0 z-40">
          <div className="container flex flex-col items-center justify-center w-full h-full">
            <a
              href={links?.discord}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => setIsWebsiteHovered(true)}
              onMouseLeave={() => setIsWebsiteHovered(false)}
              className="relative flex items-center justify-center text-text-color dark:text-dark-text-color hover:text-light-text dark:hover:text-dark-light-text py-2 px-4 rounded-lg focus:outline-none"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 640 512"
                className="w-8 h-8 lg:w-12 lg:h-12 lg:mr-2"
                fill="currentColor"
              >
                <path d="M524.531,69.836a1.5,1.5,0,0,0-.764-.7A485.065,485.065,0,0,0,404.081,32.03a1.816,1.816,0,0,0-1.923.91,337.461,337.461,0,0,0-14.9,30.6,447.848,447.848,0,0,0-134.426,0,309.541,309.541,0,0,0-15.135-30.6,1.89,1.89,0,0,0-1.924-.91A483.689,483.689,0,0,0,116.085,69.137a1.712,1.712,0,0,0-.788.676C39.068,183.651,18.186,294.69,28.43,404.354a2.016,2.016,0,0,0,.765,1.375A487.666,487.666,0,0,0,176.02,479.918a1.9,1.9,0,0,0,2.063-.676A348.2,348.2,0,0,0,208.12,430.4a1.86,1.86,0,0,0-1.019-2.588,321.173,321.173,0,0,1-45.868-21.853,1.885,1.885,0,0,1-.185-3.126c3.082-2.309,6.166-4.711,9.109-7.137a1.819,1.819,0,0,1,1.9-.256c96.229,43.917,200.41,43.917,295.5,0a1.812,1.812,0,0,1,1.924.233c2.944,2.426,6.027,4.851,9.132,7.16a1.884,1.884,0,0,1-.162,3.126,301.407,301.407,0,0,1-45.89,21.83,1.875,1.875,0,0,0-1,2.611,391.055,391.055,0,0,0,30.014,48.815,1.864,1.864,0,0,0,2.063.7A486.048,486.048,0,0,0,610.7,405.729a1.882,1.882,0,0,0,.765-1.352C623.729,277.594,590.933,167.465,524.531,69.836ZM222.491,337.58c-28.972,0-52.844-26.587-52.844-59.239S193.056,219.1,222.491,219.1c29.665,0,53.306,26.82,52.843,59.239C275.334,310.993,251.924,337.58,222.491,337.58Zm195.38,0c-28.971,0-52.843-26.587-52.843-59.239S388.437,219.1,417.871,219.1c29.667,0,53.307,26.82,52.844,59.239C470.715,310.993,447.538,337.58,417.871,337.58Z" />
              </svg>
              <div className="hidden lg:block">
                <h1 className="text-2xl font-bold text-primary-color dark:text-dark-primary-color text-left">
                  RedoxForge
                </h1>
                <div className="relative whitespace-nowrap text-sm text-theme-color h-5 w-60 py-2 px-4 transition-all duration-300 overflow-hidden">
                  <span
                    className={`${isWebsiteHovered ? "-translate-y-full" : "translate-y-0"
                      } font-bold absolute bottom-0 left-0 transform transition-transform duration-300`}
                  >
                    JOIN THE DISCORD
                  </span>
                  <span
                    className={`${isWebsiteHovered ? "translate-y-0" : "-translate-y-full"
                      } font-bold absolute bottom-0 left-0 transform transition-transform duration-300`}
                  >
                    CLICK TO JUMP TO DISCORD
                  </span>
                </div>
              </div>
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
