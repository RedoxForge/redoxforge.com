"use client";

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSwipeable } from 'react-swipeable'

import { useSupabase } from '@/utils/supabase-provider';
import { useUser } from '@/utils/useClient';
import UserHeader from '@/components/UserHeader';
import Sidebar from '@/components/Sidebar';
import Footer from '@/components/Footer';

export default function Wiki() {
  const { supabase } = useSupabase();
  const { user, loading, error } = useUser(supabase);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      if (sidebarVisible) setSidebarVisible(false);
    },
  })

  if (error) return (console.log(error));

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  const sections = [
    {
      title: 'Resources',
      description: 'Dive deep into the wealth of resources that our server provides. Learn what each resource is, how it functions, and how it can elevate your gameplay experience. test12345',
      link: '/wiki/resources/Introduction',
      svg: (
        <svg viewBox="0 0 16 16" className="w-6 h-6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13 12V5l-.009-3H3v10.5m0 0A1.5 1.5 0 0 0 4.5 14H13v-1.65L12.991 11H4.5A1.5 1.5 0 0 0 3 12.5ZM5.005 2v4l1.5-1.695L8.005 6V2h-3Z" stroke="currentColor" strokeMiterlimit="10" strokeLinejoin="bevel"></path></svg>
      ),
    },
    {
      title: 'Rules',
      description: "Gain a solid understanding of our servers rules to ensure an enjoyable and fair gaming environment for everyone. Learn the dos and donts that shape our community.",
      link: '/wiki/rules/Introduction',
      svg: (
        <svg viewBox="0 0 16 16" className="w-6 h-6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.041 14.37v-2.285a3.245 3.245 0 0 0-3.244-3.244M7.317 10H3v4h3.552v-1.916a3.257 3.257 0 0 1 3.245-3.244m0 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 6H3V2h10v4h-1.43M3.502 6v4" stroke="currentColor" strokeMiterlimit="10" strokeLinejoin="bevel"></path></svg>
      ),
    },
    {
      title: 'Plugins',
      description: 'Curious about the plugins enhancing our server? Explore our diverse plugin landscape, comprehend their functionalities, and understand how they can make your gaming journey more fascinating.',
      link: '/wiki/plugins/Introduction',
      svg: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6"
          fill="currentColor"
          viewBox="0 0 576 512"
        >
          <svg viewBox="0 0 16 16" className="w-6 h-6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.556 5.554 13.77 7.14l-5.772 4.04-5.737-4.04 2.199-1.587M3.313 7.888.813 9.72l6.996 4.926 7.039-4.926-2.33-1.682M3.285 4.74 8 8.061l4.742-3.32L8 1.338 3.286 4.74Z" stroke="currentColor" strokeMiterlimit="10" strokeLinejoin="bevel"></path></svg>
        </svg>
      ),
    },
  ];

  const additionalResources = [
    {
      title: 'Dynmap',
      description: "Experience our server in real-time with Dynmap. Traverse across its many regions and witness the dynamic evolution of the server from a birds eye view.",
      link: 'https://map.redoxforge.com',
      svg: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="currentColor" viewBox="0 0 576 512" ><path d="M408 120c0 54.6-73.1 151.9-105.2 192c-7.7 9.6-22 9.6-29.6 0C241.1 271.9 168 174.6 168 120C168 53.7 221.7 0 288 0s120 53.7 120 120zm8 80.4c3.5-6.9 6.7-13.8 9.6-20.6c.5-1.2 1-2.5 1.5-3.7l116-46.4C558.9 123.4 576 135 576 152V422.8c0 9.8-6 18.6-15.1 22.3L416 503V200.4zM137.6 138.3c2.4 14.1 7.2 28.3 12.8 41.5c2.9 6.8 6.1 13.7 9.6 20.6V451.8L32.9 502.7C17.1 509 0 497.4 0 480.4V209.6c0-9.8 6-18.6 15.1-22.3l122.6-49zM327.8 332c13.9-17.4 35.7-45.7 56.2-77V504.3L192 449.4V255c20.5 31.3 42.3 59.6 56.2 77c20.5 25.6 59.1 25.6 79.6 0zM288 152a40 40 0 1 0 0-80 40 40 0 1 0 0 80z" /></svg>
      )
    },
    {
      title: 'Bans',
      description: 'Stay updated with the list of penalized players for violations on the server. This is part of our commitment to maintaining a safe and enjoyable gaming space for everyone.',
      link: 'https://bans.redoxforge.com/bans.php',
      svg: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="currentColor" viewBox="0 0 512 512"><path d="M318.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-120 120c-12.5 12.5-12.5 32.8 0 45.3l16 16c12.5 12.5 32.8 12.5 45.3 0l4-4L325.4 293.4l-4 4c-12.5 12.5-12.5 32.8 0 45.3l16 16c12.5 12.5 32.8 12.5 45.3 0l120-120c12.5-12.5 12.5-32.8 0-45.3l-16-16c-12.5-12.5-32.8-12.5-45.3 0l-4 4L330.6 74.6l4-4c12.5-12.5 12.5-32.8 0-45.3l-16-16zm-152 288c-12.5-12.5-32.8-12.5-45.3 0l-112 112c-12.5 12.5-12.5 32.8 0 45.3l48 48c12.5 12.5 32.8 12.5 45.3 0l112-112c12.5-12.5 12.5-32.8 0-45.3l-1.4-1.4L272 285.3 226.7 240 168 298.7l-1.4-1.4z" /></svg>
      )
    },
    {
      title: 'How to Join',
      description: 'Join our vibrant Minecraft community at RedoxForge! Follow our simple step-by-step guide to get started and become part of our immersive gaming experience.',
      link: 'https://redoxforge.com/how-to-join',
      svg: (
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="currentColor" viewBox="0 0 448 512"><path d="M0 64C0 46.3 14.3 32 32 32c229.8 0 416 186.2 416 416c0 17.7-14.3 32-32 32s-32-14.3-32-32C384 253.6 226.4 96 32 96C14.3 96 0 81.7 0 64zM0 416a64 64 0 1 1 128 0A64 64 0 1 1 0 416zM32 160c159.1 0 288 128.9 288 288c0 17.7-14.3 32-32 32s-32-14.3-32-32c0-123.7-100.3-224-224-224c-17.7 0-32-14.3-32-32s14.3-32 32-32z"/></svg>
      )
    },
  ];

  return (
    <main className="flex" {...handlers}>
        <Sidebar visible={sidebarVisible} />
        <div
          className={`
          relative w-full overflow-hidden transition-blur duration-700 border-x border-accent dark:border-dark-accent
          ${sidebarVisible ? 'blur-sm lg:blur-none' : ''} 
        `}
        >
          <div
            onClick={toggleSidebar}
            className={`
            lg:hidden absolute z-50 top-0 left-0 w-full h-full
            ${sidebarVisible ? 'block' : 'hidden'}
          `}
          />

          <div className="relative h-screen overflow-y-scroll" style={{ minWidth: '25rem' }}>
            <UserHeader user={user} loading={loading} wiki={true} />
            <div className="sticky z-40 top-0 block lg:hidden bg-secondary dark:bg-dark-secondary border-y border-accent dark:border-dark-accent px-5">
              <div className="container mx-auto flex items-center justify-between text-text-color dark:text-dark-text-color hover:text-light-text dark:hover:text-dark-light-text py-1">
                <button
                  aria-label="Toggle Sidebar"
                  className="group flex flex-col items-start justify-around w-10 h-8 p-1 rounded-lg lg:hidden"
                  onClick={toggleSidebar}
                >
                  <span className="block w-full h-tiny bg-current rounded-full"></span>
                  <span
                    className={`
                    block h-tiny bg-current rounded-full transform transition-all duration-200
                    ${sidebarVisible ? 'w-full' : 'w-1/2 lg:w-full group-hover:w-full'}
                  `}
                  ></span>
                </button>
                <Link href="/home" rel="prefetch" className="font-bold text-xl pr-2">
                  RedoxForge <span className="ml-1 text-base text-theme-color font-normal">WIKI</span>
                </Link>
              </div>
            </div>

            <div className="relative h-auto lg:h-64 w-full flex flex-col xl:flex-row items-center justify-between bg-primary dark:bg-dark-primary border-y border-accent dark:border-dark-accent px-4">
              <div className="flex flex-col lg:flex-row items-center max-w-[38rem] mt-4">
                <div className="pr-4 mr-auto w-64">
                  <Image src="/Logo_small.png" alt="RedoxForge Logo" width={100} height={100} />
                </div>
                <div className="flex flex-col items-start justify-center">
                  <h1 className="text-3xl font-semibold text-text-color dark:text-dark-text-color text-center pb-4">
                    Welcome to RedoxForge Wiki
                  </h1>
                  <p className="text-gray-700 dark:text-gray-400">
                    Were actively enriching our content to serve you better. Your patience is appreciated as we build a comprehensive knowledge base for your gaming experience!
                  </p>
                </div>
              </div>

              <Link
                href="/wiki/guide/Introduction"
                rel="prefetch"
                className={`overflow-hidden group relative mx-auto transform translate-y-1/2 w-full xl:max-w-[22.813rem] 2xl:max-w-[38rem] xl:-mb-40 border border-accent dark:border-dark-accent rounded-lg bg-gray-100 dark:bg-gray-800 p-4`}
              >
                <div className="absolute left-0 top-0 w-[250px] h-[150px] transform scale-100 opacity-50 group-hover:scale-150 group-hover:opacity-100 transition-all duration-700 ease-out" style={{ background: "radial-gradient(100% 100% at 0% 0%, rgba(62, 172, 207, 0.094), transparent)" }}></div>
                <div className="flex items-center text-text-color dark:text-dark-text-color mb-4">
                  <div className="bg-theme-color opacity-75 mr-2 w-8 h-8 flex items-center justify-center rounded">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polygon points="5 3 19 12 5 21 5 3"></polygon>
                    </svg>
                  </div>
                  <h1 className="text-2xl">Getting Started</h1>
                </div>

                <p className="text-gray-700 dark:text-gray-400 text-sm">
                  Discover how to quickly get started
                </p>
              </Link>
            </div>

            <div className="min-h-screen bg-gray-100 dark:bg-gray-800">
              <div className="container mx-auto p-4 text-text-color dark:text-dark-text-color">
                <h1 className="text-3xl font-semibold mt-16 ml-2">Sections</h1>

                <section className="relative flex items-stretch flex-wrap">
                  {sections.map((section, index) => (
                    <Link
                      key={index}
                      href={section.link}
                      rel="prefetch"
                      className="w-[31.75rem] max-w-[50rem] grow mx-2"
                    >
                      <div className="group overflow-hidden relative h-auto min-h-[12.75rem] p-8 bg-primary dark:bg-dark-primary rounded-lg p-4 mt-4 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 border border-accent dark:border-dark-accent">
                        <div className="absolute left-0 top-0 w-[250px] h-[150px] transform scale-100 opacity-50 group-hover:scale-150 group-hover:opacity-100 transition-all duration-700 ease-out" style={{ background: "radial-gradient(100% 100% at 0% 0%, rgba(62, 172, 207, 0.094), transparent)" }}></div>
                        <section className="flex items-center">
                          <div className="bg-theme-color opacity-75 mr-2 w-8 h-8 flex items-center justify-center rounded">
                            {section.svg}
                          </div>
                          <h2 className="font-semibold text-lg">{section.title}</h2>
                        </section>

                        <p className="mt-6 text-gray-700 dark:text-gray-400 text-sm">
                          {section.description}
                        </p>
                      </div>
                    </Link>
                  ))}
                </section>
              </div>

              <div className="container mx-auto p-4 text-text-color dark:text-dark-text-color pb-8">
                <h1 className="text-3xl font-semibold mt-8 ml-2">Additional Resources</h1>

                <section className="relative flex flex-wrap items-stretch">
                  {additionalResources.map((resource, index) => (
                    <a
                      key={index}
                      className="w-[12.5rem] h-auto grow max-w-[25rem] m-2 hover:opacity-80 transition-all duration-200"
                      href={resource.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <div className="group overflow-hidden relative h-full min-h-[13rem] p-8 rounded-lg p-4 mt-4 bg-gray-100 dark:bg-gray-800 transition-all duration-200 border border-accent dark:border-dark-accent">
                        <div className="absolute left-0 top-0 w-[250px] h-[150px] transform scale-100 opacity-50 group-hover:scale-150 group-hover:opacity-100 transition-all duration-700 ease-out" style={{ background: "radial-gradient(100% 100% at 0% 0%, rgba(62, 172, 207, 0.094), transparent)" }}></div>
                        <section className="flex items-center">
                          <div className="opacity-75 mr-2 w-8 h-8 flex items-center justify-center">
                            {resource.svg}
                          </div>
                          <h2 className="font-semibold text-lg">{resource.title}</h2>
                        </section>

                        <p className="mt-6 text-gray-700 dark:text-gray-400 text-sm">
                          {resource.description}
                        </p>
                      </div>
                    </a>
                  ))}
                </section>

              </div>
            </div>

            <Footer />
          </div>
        </div>
    </main>
  );
}
