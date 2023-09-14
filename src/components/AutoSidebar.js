import React, { useEffect, useState } from "react";
import { useSupabase } from "@/utils/supabase-provider";
import { useUser } from "@/utils/useClient";
import Link from 'next/link';
import { useRouter, usePathname } from "next/navigation";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";

const getSVG = (group) => {
  switch (group) {
    case 'guide':
      return (
        <svg viewBox="0 0 16 16" className="w-5 h-5 mr-2 flex-shrink-0 text-theme-color" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="m13.429 8-4.681 2.702-4.681 2.703V2.594l4.68 2.703 4.682 2.702Z" stroke="currentColor" strokeMiterlimit="10" strokeLinejoin="bevel"></path></svg>
      );
    case 'plugins':
      return (
        <svg viewBox="0 0 16 16" className="w-5 h-5 mr-2 flex-shrink-0 text-theme-color" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.556 5.554 13.77 7.14l-5.772 4.04-5.737-4.04 2.199-1.587M3.313 7.888.813 9.72l6.996 4.926 7.039-4.926-2.33-1.682M3.285 4.74 8 8.061l4.742-3.32L8 1.338 3.286 4.74Z" stroke="currentColor" strokeMiterlimit="10" strokeLinejoin="bevel"></path></svg>
      );
    case 'resources':
      return (
        <svg viewBox="0 0 16 16" className="w-5 h-5 mr-2 flex-shrink-0 text-theme-color" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13 12V5l-.009-3H3v10.5m0 0A1.5 1.5 0 0 0 4.5 14H13v-1.65L12.991 11H4.5A1.5 1.5 0 0 0 3 12.5ZM5.005 2v4l1.5-1.695L8.005 6V2h-3Z" stroke="currentColor" strokeMiterlimit="10" strokeLinejoin="bevel"></path></svg>
      );
    default:
      return null;
  }
};

const NavItem = ({ to, children }) => {
  const pathname = usePathname();
  if (!to) return null;

  const isActive = `/${to}` === pathname;

  return (
    <div className={`cursor-pointer flex items-center my-4 space-x-2 space-y-4 ${isActive ? 'text-theme-color hover:opacity-80' : 'text-light-text dark:text-dark-light-text hover:text-text-color dark:hover:text-dark-text-color'} whitespace-nowrap`}>
      <Link href={to} rel="prefetch">
        {children}
      </Link>
    </div>
  );
};

const Sidebar = ({ visible, items, group }) => {
  const [newItem, setNewItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { supabase } = useSupabase();
  const { user } = useUser(supabase);
  const [admin, setAdmin] = useState(false);
  const router = useRouter();
  const [name, setName] = useState('');

  const fetchUserProfile = async () => {
    setLoading(true);
    setError(null);

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user?.id)
      .single();

    setLoading(false);

    if (error) {
      setError(error.message);
    } else {
      if (profile?.admin) {
        setAdmin(true);
      }
    }
  };

  const onAdd = async () => {
    let inputName = prompt('Please enter section name');
    if (inputName) {
      inputName = inputName.replace(/\s+/g, "-");
      inputName = (inputName.match(/[A-Za-z0-9-]+/g) || []).join('');
      setName(inputName);

      try {
        setLoading(true);
        setError(null);

        const { data: selectData, error: selectError } = await supabase
          .from(group)
          .insert({ name: inputName, position: items.length })
          .select('*');      

        if (selectError) {
          throw new Error(`Error adding item: ${selectError.message}`);
        }

        const { data, error } = await supabase
          .from(group)
          .select('*');

        if (error) {
          throw new Error(`Error fetching items: ${selectError.message}`);
        }

        setNewItem(data);
        router.push(`/wiki/${group}/${selectData[0]?.name}`);
        alert(`Success, ${inputName} was added!`);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const onDragEnd = async (result) => {
    if (!result.destination) return;

    const confirmation = window.confirm('Are you sure you want to move this item?');

    if (confirmation) {
      const itemsArray = Array.from(newItem);
      const [reorderedItem] = itemsArray.splice(result.source.index, 1);
      itemsArray.splice(result.destination.index, 0, reorderedItem);

      const updatedItems = itemsArray.map((item, index) => ({
        ...item,
        position: index,
      }));

      setNewItem(updatedItems);

      setLoading(true);
      setError(null);

      try {
        for (const item of updatedItems) {
          const { error } = await supabase
            .from(group)
            .update({ position: item.position })
            .eq('id', item.id);

          if (error) {
            throw new Error(`Error updating positions: ${error.message}`);
          }
        }
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    } else {
      setNewItem(items);
    }
  };

  useEffect(() => {
    setLoading(true);
    setError(null);

    setNewItem(items);

    setLoading(false);
  }, [items]);

  useEffect(() => {
    if (user) {
      fetchUserProfile();
    }
  }, [user, supabase]);

  const capitalize = (str) => {
    if (!str) return 'No Name Set';
    return str
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <div className={`${visible ? 'min-w-sideWidth w-96 px-5 lg:px-10' : 'w-0 min-w-0'} z-40 bg-primary dark:bg-dark-primary lg:px-10 py-6 h-screen relative h-screen overflow-y-scroll transition-width duration-700 overflow-x-hidden lg:min-w-sideWidth lg:w-96 text-text-color dark:text-dark-text-color text-sm`}>
      <div className="hidden lg:block bg-primary dark:bg-dark-primary whitespace-nowrap pb-4">
        <Link
          className="font-bold text-xl"
          href="/home"
          rel="prefetch"
        >
          RedoxForge <span className="ml-1 text-base text-theme-color font-normal">WIKI</span>
        </Link>
      </div>

      <div className="mt-4 whitespace-nowrap pb-2 text-theme-color">
        <Link
          className="flex items-center gap-1 text-xs group mb-3 text-base transition-all duration-200 text-theme hover:text-light-text dark:hover:text-dark-light-text hover:cursor-pointer "
          href="/wiki"
          rel="prefetch"
        >
          <div className="relative w-2">
            <div className="transition-all ease-out ml-0 group-hover:-ml-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </div>
          </div>
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="text-lg font-bold flex items-center flex-nowrap overflow-hidden">
        {getSVG(group)}
        {capitalize(group)}

        {admin && (
          <button className="ml-auto text-text-color dark:text-dark-text-color hover:text-light-text dark:hover:text-dark-light-text" onClick={onAdd}>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 mr-2 flex-shrink-0 text-theme-color" fill="currentColor" viewBox="0 0 448 512"><path d="M256 80c0-17.7-14.3-32-32-32s-32 14.3-32 32V224H48c-17.7 0-32 14.3-32 32s14.3 32 32 32H192V432c0 17.7 14.3 32 32 32s32-14.3 32-32V288H400c17.7 0 32-14.3 32-32s-14.3-32-32-32H256V80z" /></svg>
          </button>
        )}
      </div>

      {admin ? (
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="items">
            {(provided) => (
              <div ref={provided.innerRef} {...provided.droppableProps}>
                {newItem?.map((item, index) => (
                  <Draggable key={item.id} draggableId={String(item.id)} index={index}>
                    {(provided) => (
                      <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                        <NavItem to={`wiki/${group}/${item.name}`}>
                          {item.name?.replace(/-/g, ' ')}
                        </NavItem>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      ) : (
        <div>
          {newItem?.map((item, index) => (
            <div key={item.id}>
              <NavItem to={`wiki/${group}/${item.name}`}>
                {item.name?.replace(/-/g, ' ')}
              </NavItem>
            </div>
          ))}
        </div>
      )}

      {loading && <p>Loading...</p>}
      {error && !loading && <p>Error: {error}</p>}
    </div>
  );
};

export default Sidebar;