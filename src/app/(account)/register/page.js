/**
 * @file page.js
 * @brief Account component for in-game registration.
 */

// Ensures client-side execution.
'use client';

// Required Imports
import React, { useState } from "react";
import Link from 'next/link';

/**
 * Account component facilitates in-game user registration.
 * 
 * @returns {ReactNode} The rendered registration component.
 */
export default function Account() {

  /** @var {boolean} copied - State indicating if the command was copied to the clipboard. */
  const [copied, setCopied] = useState(false);

  /** @var {boolean} copyError - State indicating if there was an error copying the command to the clipboard. */
  const [copyError, setCopyError] = useState(false);

  /**
   * Copies the "/register" command to the clipboard and updates state accordingly.
   */
  const copyCommand = async () => {
    const command = "/register";
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      setCopyError(true);
    }
  };

  return (
    <main className="absolute inset-0 h-screen flex items-center justify-center bg-primary dark:bg-dark-primary mx-auto" style={{ maxWidth: "31.25rem" }}>
      <div className="w-full max-w-md bg-white dark:bg-dark-secondary shadow-md rounded p-8">
        <h2 className="text-3xl font-bold mb-8 text-text-color dark:text-dark-text-color text-center">Register In-Game</h2>
        <p className="mb-4 text-text-color dark:text-dark-text-color text-lg leading-6">
          Step 1:{" "}
          <span className="text-gray-700 dark:text-gray-400">
            Join our server (
            <Link
              as="/how-to-join"
              href="/how-to-join"
              className="text-theme-color hover:opacity-75"
            >
              how to join
            </Link>
            ) and use the command:
          </span>
        </p>
        <pre className="flex items-center justify-between bg-primary dark:bg-dark-primary px-3 py-2 rounded text-text-color dark:text-dark-text-color shadow-md">
          <span>/register</span>
          <button
            onClick={copyCommand}
            className={`bg-theme-color dark:bg-dark-theme-color text-light-text dark:text-dark-light-text flex py-2 px-4 rounded-lg focus:outline-none transition-opacity duration-300 ${
              copyError ? "opacity-50 cursor-not-allowed" : "opacity-75 hover:opacity-50"
            }`}
            disabled={copyError}
          >
            {copied ? (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className="w-4 h-4" fill="currentColor">
                <path d="M438.6 105.4c12.5 12.5 12.5 32.8 0 45.3l-256 256c-12.5 12.5-32.8 12.5-45.3 0l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0L160 338.7 393.4 105.4c12.5-12.5 32.8-12.5 45.3 0z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" className="w-4 h-4" fill="currentColor">
                <path d="M272 0H396.1c12.7 0 24.9 5.1 33.9 14.1l67.9 67.9c9 9 14.1 21.2 14.1 33.9V336c0 26.5-21.5 48-48 48H272c-26.5 0-48-21.5-48-48V48c0-26.5 21.5-48 48-48zM48 128H192v64H64V448H256V416h64v48c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V176c0-26.5 21.5-48 48-48z" />
              </svg>
            )}
          </button>
        </pre>
        <p className="mt-4 text-text-color dark:text-dark-text-color text-lg leading-6">
          Step 2:{" "}
          <span className="text-gray-700 dark:text-gray-400">Follow the link sent from the server to complete the process</span>
        </p>
        {copyError && (
          <p className="mt-4 text-red-500 text-sm">Error occurred while copying the command. Please try again.</p>
        )}
      </div>
    </main>
  );
}
