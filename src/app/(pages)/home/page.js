'use client'

import React, { useState, useEffect } from "react";
import { useSupabase } from "@/utils/supabase-provider";
import { useRouter } from 'next/navigation';
import Header from "@/components/Header";
import { useUser } from "@/utils/useClient";
import Image from 'next/image';

function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: undefined,
  });

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
      });
    }

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return windowSize;
}

export default function Home() {
  const { supabase } = useSupabase();
  const [announcements, setAnnouncements] = useState([]);
  const [mcUUID, setMcUUID] = useState({});
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const size = useWindowSize();
  const { user } = useUser(supabase);
  const [admin, setAdmin] = useState(false);
  const [error, setError] = useState(null);

  let PAGE_SIZE;
  if (size.width <= 640) {
    PAGE_SIZE = 2;
  } else if (size.width > 640 && size.width < 768) {
    PAGE_SIZE = 2; // sm
  } else if (size.width > 768 && size.width < 1024) {
    PAGE_SIZE = 2; // md
  } else if (size.width > 1024 && size.width < 1280) {
    PAGE_SIZE = 3; // lg
  } else if (size.width >= 1280) {
    PAGE_SIZE = 4; // xlg
  }

  const [currentPage, setCurrentPage] = React.useState(0);

  const handlePrevPage = () => {
    setCurrentPage((prevPage) => Math.max(prevPage - 1, 0));
  };

  const handleNextPage = () => {
    setCurrentPage((prevPage) => prevPage + 1);
  };

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const result = await supabase
          .from("announcements")
          .select("*")
          .order("created_at", { ascending: false });
        if (result.error) throw result.error;
        setAnnouncements(result.data);
        setLoading(false);
      } catch (err) {
        setError("An error occurred while fetching the data.");
        setLoading(false);
      }
    }
    fetchData();
  }, [supabase]);

  useEffect(() => {
    if (announcements && announcements.length > 0) {
      const fetchUserProfiles = async () => {
        const uuids = {};
        for (const announcement of announcements) {
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("mc_uuid")
            .eq("id", announcement.user)
            .single();
          if (error) {
            console.error("Error fetching profile:", error.message);
          } else {
            uuids[announcement.user] = profile.mc_uuid;
          }
        }
        setMcUUID(uuids);
      };
      fetchUserProfiles();
    }
  }, [announcements, supabase]);

  const fetchUserProfile = async () => {
    try {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user?.id)
        .single();
      if (error) throw error;
      if (profile?.admin) {
        setAdmin(true);
      }
    } catch (err) {
      setError("An error occurred while fetching user profile.");
    }
  }

  useEffect(() => {
    if (user) {
      fetchUserProfile();
    }
  }, [user, supabase]);

  const handleClick = (id) => {
    router.push(`/announcement/${id}`);
  };

  const onAdd = async () => {
    const { data, error } = await supabase
      .from('announcements')
      .insert({ image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/-Insert_image_here-.svg/1280px--Insert_image_here-.svg.png', title: 'New Announcement', content: null, user: user?.id })
      .select();

    if (error) {
      console.error('Error adding announcement:', error.message);
    } else {
      router.push(`/announcement/${data[0].id}`);
    }
  };

  const paginatedAnnouncements = announcements?.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  const imageLoader = ({ src, width, quality }) => {
    return `https://cravatar.eu/avatar/${src}?w=${width}&q=${quality || 75}`;
  };

  const isLessThanLg = typeof window !== 'undefined' && window.innerWidth < 1024; // 1024px is the default breakpoint for lg in Tailwind

  return (
    <main>
      <Header />

      <div className="flex flex-col items-center justify-between overflow-hidden ">
        <h1 className="text-2xl font-bold text-text-color dark:text-dark-text-color text-center mt-5 border-b-2 border-theme-color pb-1">Announcements test</h1>
        <div className="relative container mx-auto flex flex-wrap items-center justify-center py-2 mt-2 min-h-915 lg:min-h-835">
          {paginatedAnnouncements.map((announcement, index) => {
            const isSingleCardRow = PAGE_SIZE > 1 && paginatedAnnouncements.length < PAGE_SIZE && index === paginatedAnnouncements.length - 1 && announcements.length % PAGE_SIZE === 2;
            return (
              <div
                key={index}
                className={`${isSingleCardRow || index === 0 ? 'lg:w-full lg:flex card' : 'grow-card'} ${isLessThanLg ? 'grow-card' : ''} overflow-hidden relative slide-in-left m-2 border border-gray-200 rounded-lg shadow bg-secondary dark:bg-dark-secondary dark:border-gray-700 overflow-hidden`}
              >
                {announcement.visible === false &&
                  <div className="group absolute inline-block m-2 top-0 right-0 text-text-color dark:text-dark-text-color">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 512" className="h-5 w-5 bg-gray-500/50 rounded lg:bg-transparent" fill="currentColor">
                      <path d="M38.8 5.1C28.4-3.1 13.3-1.2 5.1 9.2S-1.2 34.7 9.2 42.9l592 464c10.4 8.2 25.5 6.3 33.7-4.1s6.3-25.5-4.1-33.7L525.6 386.7c39.6-40.6 66.4-86.1 79.9-118.4c3.3-7.9 3.3-16.7 0-24.6c-14.9-35.7-46.2-87.7-93-131.1C465.5 68.8 400.8 32 320 32c-68.2 0-125 26.3-169.3 60.8L38.8 5.1zM223.1 149.5C248.6 126.2 282.7 112 320 112c79.5 0 144 64.5 144 144c0 24.9-6.3 48.3-17.4 68.7L408 294.5c8.4-19.3 10.6-41.4 4.8-63.3c-11.1-41.5-47.8-69.4-88.6-71.1c-5.8-.2-9.2 6.1-7.4 11.7c2.1 6.4 3.3 13.2 3.3 20.3c0 10.2-2.4 19.8-6.6 28.3l-90.3-70.8zM373 389.9c-16.4 6.5-34.3 10.1-53 10.1c-79.5 0-144-64.5-144-144c0-6.9 .5-13.6 1.4-20.2L83.1 161.5C60.3 191.2 44 220.8 34.5 243.7c-3.3 7.9-3.3 16.7 0 24.6c14.9 35.7 46.2 87.7 93 131.1C174.5 443.2 239.2 480 320 480c47.8 0 89.9-12.9 126.2-32.5L373 389.9z" />

                    </svg>
                    <div className="font-semibold absolute right-full top-1/2 transform -translate-y-1/2 z-20 mr-3 w-28 bg-accent dark:bg-dark-accent text-text-color dark:text-dark-text-color text-center text-xs rounded-lg py-2 px-3 pointer-events-none opacity-0 group-hover:opacity-80">
                      Post is Hidden
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 255 255" className="absolute right-[-12px] top-1/2 transform -translate-y-1/2 -rotate-90 fill-current text-accent dark:text-dark-accent h-4 w-4"><polygon points="0,0 127.5,127.5 255,0" /></svg>
                    </div>
                  </div>
                }
                <div
                  className={`${isSingleCardRow || index === 0 ? 'lg:h-auto lg:w-1/2' : ''} h-48 flex-none bg-cover bg-center text-center overflow-hidden bg-primary dark:bg-dark-primary`}
                  style={{ backgroundImage: `url(${announcement.image_url})` }}
                  alt="Announcement"
                />
                <div className={`${isSingleCardRow || index === 0 ? 'lg:rounded-b-none lg:rounded-r lg:w-full' : ''} min-h-12 bg-secondary dark:bg-dark-secondary rounded-b p-3 flex flex-col justify-between leading-normal`}>
                  <div className="mb-8">
                    <h2 className="mb-2 text-2xl font-bold tracking-tight text-text-color dark:text-dark-text-color truncate hover:cursor-pointer" onClick={() => handleClick(announcement.id)}>{announcement.title}</h2>
                    <p className={`${isSingleCardRow || index === 0 ? 'clamp-lg' : 'clamp-sm'} mb-3 text-gray-700 dark:text-gray-400`}>{announcement.summary}</p>
                  </div>
                  <div className="flex items-center border-t-2 border-accent dark:border-dark-accent pt-4">
                    <Image
                      loader={imageLoader}
                      className="rounded-full mr-4"
                      width={40}
                      height={40}
                      src={`${mcUUID[announcement.user] || 'steve'}/64.png`}
                      alt="User Icon"
                    />
                    <div className="text-sm w-full">
                      <div className="flex w-full items-center justify-between text-light-text dark:text-dark-light-text text-sm">
                        <div className="flex items-center justify-center">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className="h-4 w-4 mr-2" fill="currentColor">
                            <path d="M128 0c17.7 0 32 14.3 32 32V64H288V32c0-17.7 14.3-32 32-32s32 14.3 32 32V64h48c26.5 0 48 21.5 48 48v48H0V112C0 85.5 21.5 64 48 64H96V32c0-17.7 14.3-32 32-32zM0 192H448V464c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V192zm64 80v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H80c-8.8 0-16 7.2-16 16zm128 0v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H208c-8.8 0-16 7.2-16 16zm144-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H336zM64 400v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H80c-8.8 0-16 7.2-16 16zm144-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H208zm112 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H336c-8.8 0-16 7.2-16 16z" />
                          </svg>
                          {new Date(announcement.created_at).toLocaleString()}
                        </div>
                        <button className="inline-flex items-center px-3 py-2 text-sm text-light-text dark:text-dark-light-text text-center bg-theme-color rounded-lg hover:opacity-50 hover:cursor-pointer focus:outline-none" onClick={() => handleClick(announcement.id)}>
                          Read More
                        </button>
                        <div id="tooltip-bottom" role="tooltip" style={{ zIndex: "100" }} className="absolute invisible inline-block px-3 py-2 text-sm font-medium text-white transition-opacity duration-300 bg-gray-900 rounded-lg shadow-sm opacity-0 tooltip dark:bg-gray-700">
                          Tooltip content
                          <div className="tooltip-arrow" data-popper-arrow></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )

          })}
        </div>
        <div className="container mx-auto px-2 flex items-center justify-between mb-4">
          <button
            onClick={handlePrevPage}
            disabled={currentPage === 0}
            className={`inline-flex items-center px-3 py-2 text-sm text-center rounded-lg focus:outline-none bg-primary rounded transition-colors duration-200 dark:bg-dark-primary text-text-color dark:text-dark-text-color 
              ${currentPage === 0 ? 'opacity-20 dark:opacity-10 cursor-not-allowed' : 'hover:cursor-pointer hover:bg-secondary dark:hover:bg-dark-secondary dark:hover:border-dark-accent-color hover:text-light-text dark:hover:text-dark-light-text hover:opacity-50'}`}
          >
            <svg aria-hidden="true" className="w-4 h-4 mr-2 -ml-1" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512">
              <path d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.2 288 416 288c17.7 0 32-14.3 32-32s-14.3-32-32-32l-306.7 0L214.6 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z" />
            </svg>
            Newer Post
          </button>
          {admin &&
            <button onClick={onAdd} className="inline-flex items-center px-3 py-2 text-sm text-light-text dark:text-dark-light-text text-center bg-theme-color rounded-lg hover:opacity-50 hover:cursor-pointer focus:outline-none">
              Create New Post
            </button>
          }
          <button
            onClick={handleNextPage}
            disabled={!announcements || (currentPage + 1) * PAGE_SIZE >= announcements.length}
            className={`inline-flex items-center px-3 py-2 text-sm text-center rounded-lg focus:outline-none bg-primary rounded transition-colors duration-200 dark:bg-dark-primary text-text-color dark:text-dark-text-color 
              ${(currentPage + 1) * PAGE_SIZE >= announcements.length ? 'opacity-20 dark:opacity-10 cursor-not-allowed' : 'hover:cursor-pointer hover:bg-secondary dark:hover:bg-dark-secondary dark:hover:border-dark-accent-color hover:text-light-text dark:hover:text-dark-light-text hover:opacity-50'}`}
          >
            Older Post
            <svg aria-hidden="true" className="w-4 h-4 ml-2 -mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"></path>
            </svg>
          </button>
        </div>
      </div>

    </main>
  );
};
