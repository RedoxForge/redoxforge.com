'use client';

import React, { useState, useRef } from "react";
//import Link from 'next/link';
import { useRouter } from "next/navigation";
import { useSupabase } from "@/utils/supabase-provider";

export default function VerifyEmail() {

    return (
        <main
          className="absolute inset-0 flex items-center justify-center bg-primary dark:bg-dark-primary py-12 px-4 sm:px-6 lg:px-8 mx-auto"
          style={{ maxWidth: "31.25rem" }}
        >
            <div className="max-w-md w-full space-y-8">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-text-color dark:text-dark-text-color">
                        Sign in to your account
                    </h2>
                </div>
            </div>
        </main>
      );
}