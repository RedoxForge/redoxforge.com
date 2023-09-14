/**
 * @file layout.jsx
 * @brief Layout component for wrapping content for the Staff Manager page.
 */

/**
 * Metadata for the layout.
 * @var {Object} metadata
 * @property {string} title - The title of the Staff Manager page.
 * @property {string} description - A brief description of the Staff Manager page.
 */
export const metadata = {
  title: 'RedoxForge - Staff Manager',
  description: 'RedoxForge Reset Staff Manager Page',
}

/**
 * Layout component that wraps its children for the Staff Manager page.
 * 
 * @function Layout
 * @param {Object} props - React component props.
 * @param {ReactNode} props.children - The children components or content to be wrapped.
 * @returns {ReactNode} The children wrapped inside a React fragment.
 */
export default function Layout({ children }) {
  return (
    <>
      {children}
    </>
  )
}

