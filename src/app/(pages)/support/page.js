'use client'

import React, { useState, useEffect } from "react";
import { useSupabase } from "@/utils/supabase-provider";
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

export default function Support() {
  const { supabase } = useSupabase();
  const router = useRouter();
  const [profiles, setProfiles] = useState([]);
  const [usernames, setUsernames] = useState({});
  const [areUsernamesLoaded, setUsernamesLoaded] = useState(false);

  useEffect(() => {
    async function fetchUserProfile() {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("mc_uuid, staff_info")
        .not("staff_info", 'eq', null);

      if (error) {
        console.error("Error fetching profiles:", error.message);
      } else {
        setProfiles(profile);
      }
    }

    fetchUserProfile();
  }, [supabase]);

  async function getUsername(mc_uuid) {
    const response = await fetch(`https://api.ashcon.app/mojang/v2/user/${mc_uuid}`);
    const data = await response.json();
    return data?.username;
  }

  useEffect(() => {
    const usernames = {};
    const promises = profiles.map(async profile => {
      const username = await getUsername(profile.mc_uuid);
      usernames[profile.mc_uuid] = username;
    });

    Promise.all(promises).then(() => {
      setUsernames(usernames);
      setUsernamesLoaded(true);
    });
  }, [profiles]);

  const roles = ['Management', 'Admin', 'Mod', 'Helper'];

  const imageLoader = ({ src, width, quality }) => {
    return `https://crafatar.com/renders/body/${src}?w=${width}&q=${quality || 75}`;
  };

  return (
    <main className="relative flex flex-col items-center justify-center">
      <h1 className="text-5xl font-bold text-text-color dark:text-dark-text-color m-20">SUPPORT</h1>
      <div className="flex flex-col items-start justify-around w-full bg-primary dark:bg-dark-primary px-4">
        <div className="animate-fade-in-right container mx-auto p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md flex items-center space-x-4 my-4">
          <div className="flex flex-col">
            <h2 className="text-xl font-medium text-black dark:text-white border-b-2 border-theme-color pb-1 mr-auto">How To Get Support</h2>
            <p className="text-gray-700 dark:text-gray-400">Our team of staff members addresses all support inquiries through tickets on our Discord Server. To join our Discord community, simply <a className="text-theme-color underline" href="https://discord.gg/cx89J2VaXA" target="_blank" rel="noopener noreferrer">click here</a> and open a ticket to receive assistance.</p>
          </div>
        </div>
        {roles.map(role => (
          <div key={role} className="slide-in-left container mx-auto flex flex-col items-start text-text-color dark:text-dark-text-color">
            <h2 className="text-2xl font-bold mb-2 m-2 pl-2 capitalize border-l-4 border-theme-color">{role}</h2>
            <div className="flex flex-wrap p-4 container mx-auto">
              {profiles.filter(profile => profile.staff_info?.role === role).map((profile, index) => (
                <div key={index} className="mt-5 overflow-hidden mx-2">
                  <Link href="/user/[id]" as={`/user/${usernames[profile.mc_uuid]}`} rel="prefetch">
                    <div className="overflow-hidden group px-4 py-5 sm:p-6 text-center flex-col items-center justify-center">
                      <h3 className="text-lg leading-6 font-medium mb-3 whitespace-pre flex items-center justify-center">
                        {usernames[profile.mc_uuid] || <div className="my-1" style={{ width: "5.938rem", height: "1.125rem" }} />}
                      </h3>
                      <Image
                        loader={imageLoader}
                        src={`${profile.mc_uuid}`}
                        alt={`Avatar of ${usernames[profile.mc_uuid]}`}
                        width="0"
                        height="0"
                        sizes="100vw"
                        quality={100}
                        style={{width: "6.25rem", height: "12.5rem"}}
                        className="rounded-full object-scale-down mx-auto group-hover:scale-105 transition-transform duration-300 delay-100 overflow-show"
                      />
                      <div className="mt-3 sm:mt-5">
                        <div className="mt-2">
                          <p className="text-sm text-gray-700 dark:text-gray-400">
                            {profile.staff_info?.title ? profile.staff_info.title.toUpperCase() : <div className="my-1" style={{ width: "5.938rem", height: "0.875rem" }} />}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
};
