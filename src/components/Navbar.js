import { useState, useEffect } from "react";
import Link from 'next/link';
import PropTypes from 'prop-types';
import { usePathname } from 'next/navigation';

const links = {
  twitter: 'https://twitter.com/RedoxForge',
  youtube: 'https://www.youtube.com/channel/UCYTV_tA4MzmFl7Z-PCiyKTQ',
  twitch: 'https://www.twitch.tv/redoxforge',
};

const NavLink = ({ href, onClick, active, children }) => {
  return (
    <Link
      href={href}
      passHref
      prefetch={false}
      onClick={onClick}
      className={`${active
          ? "text-light-text dark:text-dark-light-text"
          : "text-text-color dark:text-dark-text-color hover:text-light-text dark:hover:text-dark-light-text"
        } link font-bold`}
    >
      {children}
    </Link>
  );
};

NavLink.propTypes = {
  href: PropTypes.string.isRequired,
  onClick: PropTypes.func,
  active: PropTypes.bool,
  children: PropTypes.node.isRequired,
};

const Logo = ({ href, onClick, children }) => {
  return (
    <Link
      href={href}
      passHref
      prefetch={false}
      onClick={onClick}
      className="z-50 text-text-color dark:text-dark-text-color font-bold text-xl mx-auto lg:mx-0 hover:text-light-text dark:hover:text-dark-light-text"
    >
      {children}
    </Link>
  );
};

Logo.propTypes = {
  href: PropTypes.string.isRequired,
  onClick: PropTypes.func,
  children: PropTypes.node.isRequired,
};

const CartLink = ({ href, onClick }) => {
  return (
    <Link
      href={href}
      passHref
      prefetch={false}
      onClick={onClick}
      className="lg:ml-12 flex font-bold text-text-color dark:text-dark-text-color hover:text-light-text dark:hover:text-dark-light-text"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 576 512"
        width="24"
        height="24"
        fill="currentColor"
        className="mr-1"
      >
        {/* Shopping Cart SVG Path */}
        <path d="M0 24C0 10.7 10.7 0 24 0H69.5c22 0 41.5 12.8 50.6 32h411c26.3 0 45.5 25 38.6 50.4l-41 152.3c-8.5 31.4-37 53.3-69.5 53.3H170.7l5.4 28.5c2.2 11.3 12.1 19.5 23.6 19.5H488c13.3 0 24 10.7 24 24s-10.7 24-24 24H199.7c-34.6 0-64.3-24.6-70.7-58.5L77.4 54.5c-.7-3.8-4-6.5-7.9-6.5H24C10.7 48 0 37.3 0 24zM128 464a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm336-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z" />
      </svg>
      0
    </Link>
  );
};

CartLink.propTypes = {
  href: PropTypes.string.isRequired,
  onClick: PropTypes.func,
};

const Navbar = () => {
  const [scrollDirection, setScrollDirection] = useState("up");
  const pathname = usePathname();

  useEffect(() => {
    let lastScrollY = window.pageYOffset;
    const handleScroll = () => {
      const currentScrollY = window.pageYOffset;
      if (currentScrollY > lastScrollY) {
        setScrollDirection("down");
      } else {
        setScrollDirection("up");
      }
      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const scrollThreshold = 50;
    const handleScroll = () => {
      setIsScrolled(window.pageYOffset > scrollThreshold);
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  if (isOpen === true && scrollDirection === "down") setScrollDirection("up");

  const socialLinks = (
    <div className="flex space-x-4">
      <a
        href={links?.twitter}
        target="_blank"
        rel="noopener noreferrer"
        className="transform hover:scale-110 transition-transform duration-300 hover:text-light-text dark:hover:text-dark-light-text"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 512 512"
          width="24"
          height="24"
          fill="currentColor"
        >
          {/* Twitter SVG Path */}
          <path d="M459.37 151.716c.325 4.548.325 9.097.325 13.645 0 138.72-105.583 298.558-298.558 298.558-59.452 0-114.68-17.219-161.137-47.106 8.447.974 16.568 1.299 25.34 1.299 49.055 0 94.213-16.568 130.274-44.832-46.132-.975-84.792-31.188-98.112-72.772 6.498.974 12.995 1.624 19.818 1.624 9.421 0 18.843-1.3 27.614-3.573-48.081-9.747-84.143-51.98-84.143-102.985v-1.299c13.969 7.797 30.214 12.67 47.431 13.319-28.264-18.843-46.781-51.005-46.781-87.391 0-19.492 5.197-37.36 14.294-52.954 51.655 63.675 129.3 105.258 216.365 109.807-1.624-7.797-2.599-15.918-2.599-24.04 0-57.828 46.782-104.934 104.934-104.934 30.213 0 57.502 12.67 76.67 33.137 23.715-4.548 46.456-13.32 66.599-25.34-7.798 24.366-24.366 44.833-46.132 57.827 21.117-2.273 41.584-8.122 60.426-16.243-14.292 20.791-32.161 39.308-52.628 54.253z" />
        </svg>
      </a>
      <a
        href={links?.youtube}
        target="_blank"
        rel="noopener noreferrer"
        className="transform hover:scale-110 transition-transform duration-300 hover:text-light-text dark:hover:text-dark-light-text"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 576 512"
          width="24"
          height="24"
          fill="currentColor"
        >
          {/* YouTube SVG Path */}
          <path d="M549.655 124.083c-6.281-23.65-24.787-42.276-48.284-48.597C458.781 64 288 64 288 64S117.22 64 74.629 75.486c-23.497 6.322-42.003 24.947-48.284 48.597-11.412 42.867-11.412 132.305-11.412 132.305s0 89.438 11.412 132.305c6.281 23.65 24.787 41.5 48.284 47.821C117.22 448 288 448 288 448s170.78 0 213.371-11.486c23.497-6.321 42.003-24.171 48.284-47.821 11.412-42.867 11.412-132.305 11.412-132.305s0-89.438-11.412-132.305zm-317.51 213.508V175.185l142.739 81.205-142.739 81.201z" />
        </svg>
      </a>
      <a
        href={links?.twitch}
        target="_blank"
        rel="noopener noreferrer"
        className="transform hover:scale-110 transition-transform duration-300 hover:text-light-text dark:hover:text-dark-light-text"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 512 512"
          width="24"
          height="24"
          fill="currentColor"
        >
          {/* Twitch SVG Path */}
          <path d="M391.17,103.47H352.54v109.7h38.63ZM285,103H246.37V212.75H285ZM120.83,0,24.31,91.42V420.58H140.14V512l96.53-91.42h77.25L487.69,256V0ZM449.07,237.75l-77.22,73.12H294.61l-67.6,64v-64H140.14V36.58H449.07Z" />
        </svg>
      </a>
    </div>
  );

  const navLinks = (
    <ul className="text-center lg:space-x-8 lg:space-y-0 lg:flex space-y-6">
      <li>
        <NavLink
          href="/home"
          active={pathname === "/home"}
          onClick={() => setIsOpen(false)}
        >
          HOME
        </NavLink>
      </li>
      <li>
        <NavLink
          href="/wiki"
          active={pathname === "/wiki"}
          onClick={() => setIsOpen(false)}
        >
          WIKI
        </NavLink>
      </li>
      <li>
        <NavLink
          href="/support"
          active={pathname === "/support"}
          onClick={() => setIsOpen(false)}
        >
          SUPPORT
        </NavLink>
      </li>
      <li>
        <NavLink
            href="/forums"
            active={pathname === "/forums"}
            onClick={() => setIsOpen(false)}
        >
          FORUMS
        </NavLink>
      </li>
      <li>
        <NavLink
          href="/store"
          active={pathname === "/store"}
          onClick={() => setIsOpen(false)}
        >
          STORE
        </NavLink>
      </li>
    </ul>
  );

  return (
    <nav
      className={`
        ${isOpen ? "fixed top-0 left-0 h-screen w-full bg-primary dark:bg-dark-primary transition-all duration-300" : "sticky top-0 left-0 w-full"} 
        ${isScrolled && scrollDirection === "down" && !isOpen ? "opacity-0 z--50 pointer-events-none transition-all duration-500" : ""}
        py-4 px-6 z-20
      `}
    >
      {/* Background pseudo-element */}
      {isScrolled && !isOpen && (
        <div
          className="absolute inset-0 bg-primary dark:bg-dark-primary opacity-20 dark:opacity-20"
        />
      )}

      <div className={`${isOpen ? 'flex flex-col items-center justify-between' : ''} container mx-auto h-full`}>
        <div className="flex justify-between items-center w-full">
          {/* Hamburger menu */}
          <div className="z-20 lg:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="focus:outline-none"
            >
              <svg
                className="w-6 h-6 text-text-color dark:text-dark-text-color"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {isOpen ? (
                  <path d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

          {/* Logo */}
          <Logo href="/home" onClick={() => setIsOpen(false)}>
            RedoxForge
          </Logo>

          <div className="flex items-center">
            <div className="lg:flex items-center hidden">
              {/* Nav items */}
              <div className="lg:flex space-x-8">
                {navLinks}
              </div>

              {/* Social links */}
              <div className="flex space-x-4 lg:ml-12 text-text-color dark:text-dark-text-color">
                {socialLinks}
              </div>
            </div>

            {/* Shopping cart */}
            <CartLink href="/store" onClick={() => setIsOpen(false)} />
          </div>
        </div>
        {/* Mobile menu */}
        {isOpen && (
          <div className="bg-light-bg dark:bg-dark-bg h-full flex flex-col items-center justify-between">
            <div />
            <div className="lg:hidden text-xl flex flex-col items-center justify-center px-6 py-4 space-y-6">
              {navLinks}
            </div>
            <div className="text-text-color dark:text-dark-text-color lg:hidden text-xl flex flex-col items-center justify-center px-6 py-4 space-y-6">
              {socialLinks}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
