/**
 * @file page.js
 * @brief Account component for in-game registration.
 */

'use client'

// Required Imports
import React, { useState, useRef, useEffect } from "react";
//import Link from 'next/link';
import { useRouter } from "next/navigation";
import HCaptcha from '@hcaptcha/react-hcaptcha';
import { useSupabase } from "@/utils/supabase-provider";
import { AuthApiError } from "@supabase/supabase-js";

export default function Register() {

  const { supabase } = useSupabase();

  const router = useRouter();

  /** @var {boolean} loading - State indicating if authentication is in progress. */
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [passwordVerifyError, isPasswordError] = useState(false);

  const [emailValidateError, isEmailError] = useState(false);

  const [captchaError, isCaptchaError] = useState(false);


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

  /**
   * @fn setCaptchaToken
   * @brief allows for the use of a captcha token
   * 
   * @param captchaToken - the captcha token state lol idk
   */
  const [captchaToken, setCaptchaToken] = useState();
  
  const captcha = useRef();


  const validatePassword = (password, matchingPassword) => {
    if(password === matchingPassword) {
      return password.length >= 8; // NEED TO SET PARAMETERS SO PASSWORDS DO NOT EXCEED SQL INT LIMITS
    }
    return false;
  }

  const createAccount = async (email, password) => {
    try {
      const { user, error } = await supabase.auth.signUp({
        email,
        password,
      });
  
      if (error) {
        throw new Error(error.message);
      }
  
      return user;
    } catch (error) {
      throw new Error(error.message);
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            isEmailError(true);
            return;
        }
        isEmailError(false);

        if (!validatePassword(password, matchingPassword)) {
            isPasswordError(true);
            return;
        }
        isPasswordError(false);

        if (!captchaToken) {
            isCaptchaError(true);
            return;
        }
        isCaptchaError(false);
        //create new user
        try {
            const user = await createAccount(email, password);
        } catch (error) {
            console.error("Error in createAccount:", error.message);
            throw error;
        }

        //attempt to sign in (this will cause an error)
        const { user, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) {
            throw error;
        }

    } catch (error) {
      if(error instanceof AuthApiError && error.message === "Email not confirmed") {
        console.log("Email not confirmed. Redirecting to verifyEmail page...");
        router.push("register/verifyEmail");
      } else {
        setError(error.message);
        console.error('Error in submitHandler:', error);
      }
    } finally {
        setLoading(false);
    }
  };

  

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
          <div className="mb-4 flex items-center justify-center">
            <HCaptcha
              ref={captcha}
              sitekey="5aae81c8-f287-4089-8834-13ffa125290a"
              onVerify={(token) => {
                setCaptchaToken(token)
              }}
            />
          </div>
          {/* end of the captcha section */}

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
        {captchaError && (
          <p className="mt-4 text-red-500 text-sm">Please complete the captcha</p>
        )}
        
      </div>
    </main>
  );
}
