'use client'

import { useSupabase } from "@/utils/supabase-provider";
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/AutoSidebar';
import UserHeader from "@/components/UserHeader";
import { useUser } from "@/utils/useClient";
import Link from 'next/link';
import Footer from "@/components/Footer";
import { useSwipeable } from 'react-swipeable'
import SubBackground from "@/components/SubBackground";

export default function Layout({ children }) {
  const { supabase } = useSupabase();
  const pathname = usePathname();
  const id = pathname ? pathname.split('/')[2] : null;
  const slug = pathname ? pathname.split('/').pop() : null;
  const router = useRouter();
  const [page, setPage] = useState(null);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const { user, loading } = useUser(supabase);

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      if (sidebarVisible) setSidebarVisible(false);
    }
  })

  useEffect(() => {
    async function fetchData() {
      if (id) {
        const { data, error } = await supabase
          .from(id)
          .select('*')
          .order('position', { ascending: true });    

        if (error) {
          router.push('/wiki');
        } else {
          setPage(data);
        }

        if (slug !== id) {
          const { data, error } = await supabase
            .from(id)
            .select('*')
            .eq('name', slug)
            .single();
          if (error) {
            router.push('/wiki');
          }
        }
      }
    }
    fetchData();
  }, [supabase, id]);

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  return (
    <div className="relative flex" {...handlers}>
      <Sidebar visible={sidebarVisible} items={page} group={id} />
      <div className={`${sidebarVisible ? 'blur-sm lg:blur-none' : ''} bg-gray-100 dark:bg-gray-800 transition-blur border-x border-accent dark:border-dark-accent duration-700 relative w-full overflow-hidden`} >
        <div className={`${sidebarVisible ? 'block' : 'hidden'} lg:hidden absolute z-50 top-0 left-0 w-full h-full`} onClick={toggleSidebar} />

        <div className="relative overflow-y-scroll h-screen" style={{ minWidth: "25rem" }}>
          <UserHeader user={user} loading={loading} wiki={true} />
          
          <span className="sticky z-40 top-0 block lg:hidden bg-secondary dark:bg-dark-secondary border-y border-accent dark:border-dark-accent px-5">
            <div className="container mx-auto flex items-center justify-between text-text-color dark:text-dark-text-color hover:text-light-text dark:hover:text-dark-light-text py-1">
              <button
                className="group flex flex-col items-start justify-around w-10 h-8 p-1 rounded-lg lg:hidden"
                onClick={toggleSidebar}
              >
                <span className={`block w-full h-tiny bg-current rounded-full`}></span>
                <span className={`block h-tiny bg-current rounded-full transform transition-all duration-200 ${sidebarVisible ? 'w-full' : ''} ${!sidebarVisible && 'w-1/2 lg:w-full group-hover:w-full'}`}></span>
              </button>

              <Link
                className="font-bold text-xl pr-2"
                href="/home"
                rel="prefetch"
              >
                RedoxForge <span className="ml-1 text-base text-theme-color font-normal">WIKI</span>
              </Link>
            </div>
          </span>
          <SubBackground />
          {children}
          <Footer />
        </div>
      </div>
    </div>
  )
}
