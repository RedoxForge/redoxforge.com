/**
 * @file page.js
 * @brief StaffManager component for managing and displaying staff profiles.
 */

// Ensures client-side execution.
'use client';

// Required Imports
import React, { useState, useEffect } from "react";
import { useSupabase } from "@/utils/supabase-provider";
import Image from 'next/image';
import Link from 'next/link';

/**
 * StaffManager component facilitates the management and display of staff profiles.
 * 
 * @returns {ReactNode} The rendered staff manager component.
 */
export default function StaffManager() {

  /** Supabase client instance. */
  const { supabase } = useSupabase();

  /** @var {Array} staffProfiles - List of staff profiles fetched from the database. */
  const [staffProfiles, setStaffProfiles] = useState([]);

  /** @var {Object} usernames - Object mapping Minecraft UUIDs to their usernames. */
  const [usernames, setUsernames] = useState({});

  /** @var {string} searchTerm - Term for searching staff profiles. */
  const [searchTerm, setSearchTerm] = useState("");

  /** @var {string|null} sortField - Field by which staff profiles are sorted. */
  const [sortField, setSortField] = useState(null);

  /** @var {string} sortDirection - Direction of the sort (asc or desc). */
  const [sortDirection, setSortDirection] = useState("asc");

  /**
   * Effect hook to fetch staff profiles from the database.
   */
  useEffect(() => {
    async function fetchStaffProfiles() {
      const { data: profiles, error } = await supabase
        .from("profiles")
        .select("mc_uuid, admin, staff_info")
        .not("staff_info", 'eq', null);

      if (error) {
        console.error("Error fetching staff profiles:", error.message);
      } else {
        setStaffProfiles(profiles);
      }
    }

    fetchStaffProfiles();
  }, [supabase]);

  /**
   * Fetches the Minecraft username associated with the given UUID.
   * 
   * @param {string} mc_uuid - Minecraft UUID.
   * @returns {string} The Minecraft username.
   */
  async function getUsername(mc_uuid) {
    const response = await fetch(`https://api.ashcon.app/mojang/v2/user/${mc_uuid}`);
    const data = await response.json();
    return data?.username;
  }

  useEffect(() => {
    const promises = staffProfiles.map(async profile => {
      const username = await getUsername(profile.mc_uuid);
      return { mc_uuid: profile.mc_uuid, username };
    });

    Promise.all(promises).then((usernames) => {
      setUsernames(usernames.reduce((obj, item) => {
        obj[item.mc_uuid] = item.username;
        return obj;
      }, {}));
    });
  }, [staffProfiles]);

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleSort = (field) => {
    let direction = "asc";
    if (sortField === field && sortDirection === "asc") {
      direction = "desc";
    }
    setSortField(field);
    setSortDirection(direction);
  };

  const sortedProfiles = [...staffProfiles].sort((a, b) => {
    let aValue;
    let bValue;

    if (sortField === 'username') {
      aValue = usernames[a.mc_uuid] || '';
      bValue = usernames[b.mc_uuid] || '';
    } else if (sortField === 'mc_uuid') {
      aValue = a.mc_uuid || '';
      bValue = b.mc_uuid || '';
    } else if (sortField === 'admin') {
      aValue = a.admin ? 1 : 0;
      bValue = b.admin ? 1 : 0;
    } else {
      aValue = a.staff_info?.[sortField] || '';
      bValue = b.staff_info?.[sortField] || '';
    }

    if (aValue < bValue) {
      return sortDirection === "asc" ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortDirection === "asc" ? 1 : -1;
    }
    return 0;
  });

  const filteredProfiles = sortedProfiles.filter(profile =>
  (usernames[profile.mc_uuid]?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    profile.mc_uuid?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    profile.staff_info?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    profile.staff_info?.role?.toLowerCase().includes(searchTerm.toLowerCase())
  )
  );

  const imageLoader = ({ src, width, quality }) => {
    return `https://crafatar.com/renders/head/${src}?overlay&scale=2`;
  };

  const ArrowIcon = ({ field }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 inline ml-1 transform ${sortField !== field && 'rotate-180'} ${sortDirection === 'desc' && 'rotate-180'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
    </svg>
  );

  return (
    <div className="flex items-center justify-center">
      <main className="flex flex-col items-center justify-center py-5 px-4 text-text-color dark:text-dark-text-color">
        <h1 className="text-5xl font-bold m-20">STAFF MANAGER</h1>
        <div className="relative flex items-center justify-center">
          <input
            type="text"
            placeholder="Search"
            value={searchTerm}
            onChange={handleSearchChange}
            className="appearance-none relative block w-full pl-10 py-2 my-2 border border-accent dark:border-dark-accent placeholder-accent dark:placeholder-dark-accent text-primary dark:text-dark-primary rounded-md sm:text-sm"
          />
          <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" fill="currentColor" xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 512 512"><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z" /></svg>
        </div>
        <div className="w-full bg-primary dark:bg-dark-primary shadow-lg rounded-lg p-5 overflow-x-auto">
          <table className="table-auto min-w-full text-left">
            <thead>
              <tr className="uppercase text-sm leading-normal">
                <th className="py-3 px-6">Image</th>
                <th className="py-3 px-6 cursor-pointer select-none" onClick={() => handleSort('username')}>
                  <div className="flex items-center">
                    <span>Username</span>
                    <ArrowIcon field='username' />
                  </div>
                </th>
                <th className="py-3 px-6 cursor-pointer select-none" onClick={() => handleSort('mc_uuid')}>
                  <div className="flex items-center">
                    <span>UUID</span>
                    <ArrowIcon field='mc_uuid' />
                  </div>
                </th>
                <th className="py-3 px-6 cursor-pointer select-none" onClick={() => handleSort('title')}>
                  <div className="flex items-center">
                    <span>Title</span>
                    <ArrowIcon field='title' />
                  </div>
                </th>
                <th className="py-3 px-6 cursor-pointer select-none" onClick={() => handleSort('role')}>
                  <div className="flex items-center">
                    <span>Role</span>
                    <ArrowIcon field='role' />
                  </div>
                </th>
                <th className="py-3 px-6 cursor-pointer select-none" onClick={() => handleSort('admin')}>
                  <div className="flex items-center">
                    <span>Admin</span>
                    <ArrowIcon field='admin' />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="text-sm font-light text-primary dark:text-dark-primary">
              {filteredProfiles.map(profile => (
                <tr key={profile.mc_uuid} className="border-b border-accent dark:border-dark-accent hover:bg-accent hover:bg-opacity-10 dark:hover:bg-dark-accent dark:hover:bg-opacity-10">
                  <td className="py-3 px-6 text-center">
                    <div className="flex items-start">
                      <Image loader={imageLoader} src={profile.mc_uuid} alt="avatar" width={32} height={32} />
                    </div>
                  </td>
                  <td className="py-3 px-6">
                    <Link href={`/user/${usernames[profile.mc_uuid]}`}>{usernames[profile.mc_uuid]}</Link>
                  </td>
                  <td className="py-3 px-6">{profile.mc_uuid}</td>
                  <td className="py-3 px-6">{profile.staff_info?.title || '-'}</td>
                  <td className="py-3 px-6">{profile.staff_info?.role || '-'}</td>
                  <td className="py-3 px-6">{profile.admin ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
