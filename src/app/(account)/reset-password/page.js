/**
 * @file page.js
 * @brief ResetPassword component for user password reset.
 */

// Ensures client-side execution.
'use client';

// Required Imports
import { useState, useRef } from "react";
import { useSupabase } from "@/utils/supabase-provider";

/**
 * ResetPassword component facilitates user password reset via email.
 * 
 * @returns {ReactNode} The rendered password reset component.
 */
export default function ResetPassword() {

  /** Supabase client instance. */
  const { supabase } = useSupabase();

  /** @var {string} email - Email input from the user for password reset. */
  const [email, setEmail] = useState("");

  /** @var {boolean} loading - State indicating if reset operation is in progress. */
  const [loading, setLoading] = useState(false);

  /** @var {string} message - Message to display to the user. */
  const [message, setMessage] = useState("");

  /**
   * Asynchronously resets the password for the provided email.
   * 
   * @param {string} email - User's email to send the reset link.
   */
  const resetPassword = async (email) => {
    setLoading(true);
    setMessage("");

    /**
     * Validates the provided email using a regex pattern.
     * 
     * @param {string} email - The email to validate.
     * @returns {boolean} True if the email is valid, otherwise false.
     */
    const validateEmail = (email) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    };

    validateEmail(email);

    // ... (Logic for sending reset email and updating the message)

    setLoading(false);
  };

  /**
   * Handles the form submission for password reset.
   * 
   * @param {Event} e - Form submit event.
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    resetPassword(email);
  };

  return (
    <main
      className="absolute inset-0 h-screen flex items-center justify-center bg-primary dark:bg-dark-primary py-12 px-4 sm:px-6 lg:px-8 mx-auto"
      style={{ maxWidth: "31.25rem" }}
    >
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-text-color dark:text-dark-text-color">
            Reset your password
          </h2>
        </div>
        <form className="mt-8 space-y-2" onSubmit={handleSubmit}>
          <div className="relative rounded-md -space-y-px">
            <label
              htmlFor="email-address"
              className="relative sr-only text-text-color dark:text-dark-text-color"
            >
              Email address
            </label>
            <div className="relative flex items-center jestify-center">
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none relative block w-full pl-10 py-2 my-2 border border-accent dark:border-dark-accent placeholder-gray-500 text-primary dark:text-dark-primary rounded-md sm:text-sm"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email address"
              />
              <svg
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
            </div>

            {message && (
              <div className="flex items-center text-red-500 text-sm">
                <svg
                  className="w-4 h-4 mr-2"
                  fill="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 512 512"
                >
                  <path d="M256 32c14.2 0 27.3 7.5 34.5 19.8l216 368c7.3 12.4 7.3 27.7 .2 40.1S486.3 480 472 480H40c-14.3 0-27.6-7.7-34.7-20.1s-7-27.8 .2-40.1l216-368C228.7 39.5 241.8 32 256 32zm0 128c-13.3 0-24 10.7-24 24V296c0 13.3 10.7 24 24 24s24-10.7 24-24V184c0-13.3-10.7-24-24-24zm32 224a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z" />
                </svg>
                {message}
              </div>
            )}
          </div>
          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-text-color dark:text-dark-text-color bg-theme-color dark:bg-dark-theme-color hover:opacity-50 focus:outline-none"
              disabled={loading}
            >
              {loading ? "Loading..." : "Reset password"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
