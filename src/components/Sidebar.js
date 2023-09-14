import Link from 'next/link';
import PropTypes from 'prop-types';

const NavItem = ({ to, children, icon }) => {

  const handleClick = (e) => {
    if (to === '/wiki') {
      e.preventDefault();
      window.location.reload();
    }
  };

  return (
    <Link 
      href={to}
      onClick={handleClick}
      rel="prefetch"
      className="block cursor-pointer py-2 px-4 rounded-md hover:text-light-text dark:hover:text-dark-light-text"
    >
        <div className="flex items-center">
          {icon && (
            <div className="mr-2">
              {icon}
            </div>
          )}
          <span className="text-sm font-medium whitespace-nowrap">
            {children}
          </span>
        </div>
    </Link>
  );
};

NavItem.propTypes = {
  to: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  icon: PropTypes.node,
};

const Sidebar = ({ visible }) => {
  return (
    <div className={`${visible ? 'min-w-sideWidth w-96 px-5 lg:px-10' : 'w-0 min-w-0'} lg:px-10 py-6 h-screen relative h-screen overflow-y-scroll transition-width duration-700 overflow-x-hidden lg:min-w-sideWidth lg:w-96 text-text-color dark:text-dark-text-color text-sm`}>
      <div className="hidden lg:block bg-primary dark:bg-dark-primary whitespace-nowrap pb-4">
        <Link className="font-bold text-xl" href="/home" rel="prefetch">
          RedoxForge <span className="ml-1 text-base text-theme-color font-normal">WIKI</span>
        </Link>
      </div>
      <NavItem to="/wiki" icon={<svg viewBox="0 0 16 16" className="w-4 h-4 mr-2" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.889 13.83V8h4.222v5.83M3 5.494v8.338h10V5.54L7.994 2.02 3 5.493Z" stroke="currentColor" strokeMiterlimit="10" strokeLinejoin="bevel"></path></svg>}>
        Home
      </NavItem>
      <NavItem to="/wiki/guide/Introduction" icon={<svg viewBox="0 0 16 16" className="w-4 h-4 mr-2" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="m13.429 8-4.681 2.702-4.681 2.703V2.594l4.68 2.703 4.682 2.702Z" stroke="currentColor" strokeMiterlimit="10" strokeLinejoin="bevel"></path></svg>}>
        Getting Started
      </NavItem>
      <div className="border-b mb-4 border-accent dark:border-dark-accent" />
      <NavItem to="/wiki/resources/Introduction" icon={<svg viewBox="0 0 16 16" className="w-4 h-4 mr-2" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13 12V5l-.009-3H3v10.5m0 0A1.5 1.5 0 0 0 4.5 14H13v-1.65L12.991 11H4.5A1.5 1.5 0 0 0 3 12.5ZM5.005 2v4l1.5-1.695L8.005 6V2h-3Z" stroke="currentColor" strokeMiterlimit="10" strokeLinejoin="bevel"></path></svg>}>
        Resources
      </NavItem>
      <NavItem to="/wiki/rules/Introduction" icon={<svg viewBox="0 0 16 16" className="w-4 h-4 mr-2" width="16" height="16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.041 14.37v-2.285a3.245 3.245 0 0 0-3.244-3.244M7.317 10H3v4h3.552v-1.916a3.257 3.257 0 0 1 3.245-3.244m0 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 6H3V2h10v4h-1.43M3.502 6v4" stroke="currentColor" strokeMiterlimit="10" strokeLinejoin="bevel"></path></svg>}>
        Rules
      </NavItem>
      <NavItem to="/wiki/plugins/Introduction" icon={<svg viewBox="0 0 16 16" className="w-4 h-4 mr-2" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.556 5.554 13.77 7.14l-5.772 4.04-5.737-4.04 2.199-1.587M3.313 7.888.813 9.72l6.996 4.926 7.039-4.926-2.33-1.682M3.285 4.74 8 8.061l4.742-3.32L8 1.338 3.286 4.74Z" stroke="currentColor" strokeMiterlimit="10" strokeLinejoin="bevel"></path></svg>}>
        Plugins
      </NavItem>
    </div>
  );
};

Sidebar.propTypes = {
  visible: PropTypes.bool.isRequired,
};

export default Sidebar;
