/**
 * @file page.js
 * @brief Account component for in-game registration.
 */

// Ensures client-side execution.
'use client';

// Required Imports
import React, { useState, useRef } from "react";
import Link from 'next/link';
import HCaptcha from '@hcaptcha/react-hcaptcha';

/**
 * Account component facilitates in-game user registration.
 * 
 * @returns {ReactNode} The rendered registration component.
 */
export default function Account() {


  /** @var {boolean} loading - State indicating if authentication is in progress. */
  const [loading, setLoading] = useState(false);

  const [passwordVerifyError, isPasswordError] = useState(false);

  const [emailValidateError, isEmailError] = useState(false);

  /** @var {string} captchaToken - Token from the captcha verification. */
  const [captchaToken, setCaptchaToken] = useState();

  const captcha = useRef();



  /** BOYS... */

  /**
   * @fn setEmail
   * @brief changes the variable email when onChange event is triggered
   * 
   * @param email - the varible to be changed
   */
  const [email, setEmail] = useState('');
  
  /**
   * @fn setPassword
   * @brief changes the variable password when onChange event is triggered
   * 
   * @param password - the input text from the input box
   */
  const [password, setPassword] = useState('');

  /**
   * @fn setMatchingPassword
   * @brief changes the variable matchingPassword when onChange event is triggered
   * 
   * @param matchingPassword - the input text from the verify password section
   */
  const [matchingPassword, setMatchingPassword] = useState('');

  const submitHandler = () => {
    
    if(password !== matchingPassword) {
      isPasswordError(true);
    }
    else {
      isPasswordError(false);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      isEmailError(true);
    }
    else {
      isEmailError(false);
    }
    
  }

  

  return (
    <main className="absolute inset-0 h-screen flex items-center justify-center bg-primary dark:bg-dark-primary mx-auto" style={{ maxWidth: "33.25rem" }}>
      <div className="w-full max-w-md bg-white dark:bg-dark-secondary shadow-md rounded p-8">
        <h2 className="text-3xl font-bold mb-8 text-text-color dark:text-dark-text-color text-center">Create an account</h2>
        

          {/*start of the email section */}
          <div className="mb-4">
            <input
            type="text"
            value = {email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email"
            className="w-full px-3 py-2 border rounded text-text-color dark:text-dark-text-color shadow-sm focus:outline-none focus:border-theme-color"
            />
          </div>
          {/*end of the email section */}

          {/* start of the password section */}
          <div className="mb-4">
            <input 
              type="password" // other types include "text, password, radio, checkbox, submit, file, date" 
              value = {password} 
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password"
              className="w-full px-3 py-2 border rounded text-text-color dark:text-dark-text-color shadow-sm focus:outline-none focus:border-theme-color"
            />
          </div>
          {/* end of the password section */}

          {/* start of password verification section */}
          <div className="mb-4">
            <input
            type="password"
            value = {matchingPassword}
            onChange={(e) => setMatchingPassword(e.target.value)}
            placeholder="Confirm password"
            className="w-full px-3 py-2 border rounded text-text-color dark:text-dark-text-color shadow-sm focus:outline-none focus:border-theme-color"
            />
          </div>
          {/* end of password verification section */}

          {/* start of captcha section */}
          <div className="flex items-center justify-center">
            <HCaptcha
              ref={captcha}
              sitekey="5aae81c8-f287-4089-8834-13ffa125290a"
              onVerify={(token) => {
                setCaptchaToken(token)
              }}
            />
          </div>

          {/* start of submission button section */}

          
          <div>
            <button
              type="submit"
              onClick={submitHandler}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-text-color dark:text-dark-text-color bg-theme-color dark:bg-dark-theme-color hover:opacity-50 focus:outline-none"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="mr-2">Loading...</span>
                  <svg
                    className="animate-spin h-4 w-4 border-b-2 border-white rounded-full"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                  </svg>
                </>
              ) : (
                "Create Account"
              )}
            </button>
          </div>
          {/* end of submission button section */}

        {emailValidateError && (
          <p className="mt-4 text-red-500 text-sm">Please enter a valid email</p>
        )}
        {passwordVerifyError && (
          <p className="mt-4 text-red-500 text-sm">Your passwords do not match. Please try again</p>
        )}
        
      </div>
    </main>
  );
}
