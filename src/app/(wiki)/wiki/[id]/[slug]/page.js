'use client'

import { useSupabase } from "@/utils/supabase-provider";
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import RichTextEditor from '@/components/Editor';
import { useUser } from "@/utils/useClient";
import DOMPurify from 'dompurify';
import { convertFromRaw } from 'draft-js';
import { stateToHTML } from 'draft-js-export-html';

export default function WikiPage() {
  const { supabase } = useSupabase();
  const { user } = useUser(supabase);
  const pathname = usePathname();
  const router = useRouter();
  const id = pathname ? pathname.split('/')[2] : null;
  const slug = pathname ? pathname.split('/').pop() : null;
  const [page, setPage] = useState(null);
  const [content, setContent] = useState([]);
  const [name, setName] = useState('');
  const [admin, setAdmin] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const rawToHTML = (rawContent) => {
    if (!rawContent) return;

    let contentState;
    try {
      contentState = convertFromRaw(JSON.parse(rawContent));
    } catch (error) {
      console.error(`Failed to parse raw content: ${error}`);
      return;
    }

    const options = {
      entityStyleFn: (entity) => {
        const entityType = entity.get('type').toLowerCase();
        if (entityType === 'image') {
          const data = entity.getData();
          return {
            element: 'img',
            attributes: {
              src: data.src,
              className: data.style,
              width: data.width,
              height: data.height,
            },
          };
        }
      },
    };

    let newHTML;
    try {
      newHTML = stateToHTML(contentState, options);
    } catch (error) {
      console.error(`Failed to convert content state to HTML: ${error}`);
      return;
    }

    const modifiedHTML = newHTML.replace(/&nbsp;<\/img>/g, '</img>');
    const finalHTML = modifiedHTML.replace(/<ul>/g, '<ul class="custom-list-style">');

    return { __html: finalHTML };
  };

  const fetchUserProfile = async () => {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user?.id)
      .single();

    if (error) {
      console.error(error.message);
    } else {
      if (profile?.admin) {
        setAdmin(true);
      }
    }
  }

  useEffect(() => {
    if (user) {
      fetchUserProfile();
    }
  }, [user, supabase]);

  useEffect(() => {
    async function fetchData() {
      if (id) {
        const { data, error } = await supabase
          .from(id)
          .select('*')
          .eq('name', slug);
        if (error) {
          console.error('Error fetching page:', error.message);
        } else if (data && data.length > 0) {
          setPage(data[0]);
          setName(data[0].name);
          setContent(data[0].content || []);
        }
      }
    }
    fetchData();
  }, [supabase, id]);

  const addSection = (section) => {
    setContent(oldContent => Array.isArray(oldContent) ? [...oldContent, { ...section, subtitle: "" }] : [{ ...section, subtitle: "" }]);
  }

  function removeSection(sectionIndex) {
    setContent(oldContent => oldContent.filter((_, index) => index !== sectionIndex));
  }

  const onSave = async () => {
    if (!name || name.trim() === '') {
      alert('Please enter a valid name.');
      return;
    }

    try {
      const { data, error } = await supabase
        .from(id)
        .update({
          name: name,
          content: content,
        })
        .eq('name', slug);

      if (error) {
        console.error('Error saving page:', error.message);
      } else if (data && data.length > 0) {
        setPage(data[0]);
        setContent(data[0].content || []);
        setName(data[0].name);
      } else {
        console.error('Received null data from the server while saving page');
      }
      setEditMode(false);
      router.push(`/wiki/${id}/${name}`);
    } catch (error) {
      console.error('Error during onSave:', error);
    }
  };

  const onDelete = async () => {
    if (slug === 'Introduction') {
      return;
    }

    const confirmDelete = window.confirm('Are you sure you want to delete this announcement?');

    if (!confirmDelete) {
      return;
    }

    const { error } = await supabase
      .from(id)
      .delete()
      .eq('name', slug);

    if (error) {
      console.error('Error deleting:', error.message);
    } else {
      window.location.href = `/wiki/${id}`;
    }
  };

  const onEdit = () => {
    setEditMode(true);
  };

  return (
    <main className="container mx-auto min-h-screen relative flex p-4 space-y-4 flex-nowrap text-text-color dark:text-dark-text-color">
      <div className="relative xl:pl-40 pt-10 w-full" style={{ maxWidth: "67.5rem" }}>
        {admin && editMode && slug !== 'Introduction' ? (
          <>
            <input
              className="p-2 border rounded-md bg-white dark:bg-gray-700 text-4xl font-semibold mb-8 border-b border-accent dark:border-dark-accent"
              type="text"
              value={name?.replace(/-/g, ' ')}
              onChange={e => setName(e.target.value.replace(/\s+/g, "-"))}
              placeholder="Name"
            />
            <div className="border-b border-accent dark:border-dark-accent" />
          </>
        ) : (
          <h1 className="text-4xl font-semibold pb-8 border-b border-accent dark:border-dark-accent">{name?.replace(/-/g, ' ')}</h1>
        )
        }
        {content?.map((section, i) => {
          const sanitizedHTML = DOMPurify.sanitize(section.content);

          return (
            <div key={section.id} id={section.subtitle.replace(/\W/g, '_')} className="space-y-2 mt-16">
              {editMode === true ? (
                <>
                  <input
                    className="border rounded-md bg-white dark:bg-gray-700"
                    type="text"
                    value={section.subtitle}
                    onChange={e => {
                      const newContent = [...content];
                      newContent[i].subtitle = e.target.value;
                      setContent(newContent);
                    }}
                    placeholder="Subtitle"
                  />
                  <RichTextEditor
                    className="bg-white dark:bg-gray-700 border rounded-md"
                    name="editableContent"
                    value={section.content}
                    onChange={(htmlContent) => {
                      const newContent = [...content];
                      newContent[i].content = htmlContent;
                      setContent(newContent);
                    }}
                  />
                  <button className="w-40 bg-transparent hover:bg-red-500 text-red-700 font-semibold hover:text-white py-2 px-4 border border-red-500 hover:border-transparent rounded" onClick={() => removeSection(i)}>
                    Remove section
                  </button>
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-semibold mb-6">{section.subtitle}</h2>
                  <div className="text-gray-700 dark:text-gray-400 text-base" dangerouslySetInnerHTML={rawToHTML(sanitizedHTML)} />
                </>
              )}
            </div>
          );
        })}

        {editMode === true &&
          <div className="py-4">
            <button className="w-40 bg-transparent hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-2 px-4 border border-blue-500 hover:border-transparent rounded" onClick={() => addSection({ id: Date.now(), content: "" })}>
              Add section
            </button>
          </div>
        }
      </div>

      <div className="hidden md:block text-xs pl-4 ml-4 sticky top-32 left-0 h-full border-l border-accent dark:border-dark-accent" style={{ minWidth: "6.25rem" }}>
        <div className="mb-4">ON THIS PAGE:</div>
        {content?.map((section, i) => (
          <div
            key={i}
            onClick={() => document.getElementById(section.subtitle.replace(/\W/g, '_')).scrollIntoView({ behavior: "smooth", block: "start" })}
            className="hover:cursor-pointer mt-2 text-light-text dark:text-dark-light-text hover:text-text-color dark:hover:text-dark-text-color"
          >
            {section.subtitle}
          </div>
        ))}
      </div>

      {admin &&
        <div className="fixed items-center justify-center z-50 bottom-0 left-0 w-full">
          <div className="mx-auto w-40 bg-secondary dark:bg-dark-secondary opacity-75 flex items-center justify-center border-t border-accent rounded-t-lg dark:border-dark-accent">
            {editMode === true &&
              <button className="relative group" onClick={onSave}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className="h-5 w-5 m-2 text-text-color dark:text-dark-text-color" fill="currentColor">
                  <path d="M64 32C28.7 32 0 60.7 0 96V416c0 35.3 28.7 64 64 64H384c35.3 0 64-28.7 64-64V173.3c0-17-6.7-33.3-18.7-45.3L352 50.7C340 38.7 323.7 32 306.7 32H64zm0 96c0-17.7 14.3-32 32-32H288c17.7 0 32 14.3 32 32v64c0 17.7-14.3 32-32 32H96c-17.7 0-32-14.3-32-32V128zM224 288a64 64 0 1 1 0 128 64 64 0 1 1 0-128z" />
                </svg>

                <div className="opacity-0 w-24 bg-accent dark:bg-dark-accent text-text-color dark:text-dark-text-color text-center text-xs rounded-lg py-2 absolute z-10 group-hover:opacity-80 bottom-full left-1/2 transform -translate-x-1/2 px-3 mb-1 pointer-events-none">
                  Save Post
                  <svg className="absolute text-accent dark:text-dark-accent h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255"><polygon className="fill-current" points="0,0 127.5,127.5 255,0" /></svg>
                </div>
              </button>
            }
            {editMode === false &&
              <button className="relative group inline-block" onClick={onEdit}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" className="h-5 w-5 m-2 text-text-color dark:text-dark-text-color" fill="currentColor">
                  <path d="M471.6 21.7c-21.9-21.9-57.3-21.9-79.2 0L362.3 51.7l97.9 97.9 30.1-30.1c21.9-21.9 21.9-57.3 0-79.2L471.6 21.7zm-299.2 220c-6.1 6.1-10.8 13.6-13.5 21.9l-29.6 88.8c-2.9 8.6-.6 18.1 5.8 24.6s15.9 8.7 24.6 5.8l88.8-29.6c8.2-2.7 15.7-7.4 21.9-13.5L437.7 172.3 339.7 74.3 172.4 241.7zM96 64C43 64 0 107 0 160V416c0 53 43 96 96 96H352c53 0 96-43 96-96V320c0-17.7-14.3-32-32-32s-32 14.3-32 32v96c0 17.7-14.3 32-32 32H96c-17.7 0-32-14.3-32-32V160c0-17.7 14.3-32 32-32h96c17.7 0 32-14.3 32-32s-14.3-32-32-32H96z" />
                </svg>
                <div className="opacity-0 w-24 bg-accent dark:bg-dark-accent text-text-color dark:text-dark-text-color text-center text-xs rounded-lg py-2 absolute z-10 group-hover:opacity-80 bottom-full left-1/2 transform -translate-x-1/2 px-3 mb-1 pointer-events-none">
                  Edit Post
                  <svg className="absolute text-accent dark:text-dark-accent h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255"><polygon className="fill-current" points="0,0 127.5,127.5 255,0" /></svg>
                </div>
              </button>
            }
            {slug !== 'Introduction' &&
              <button className="relative group inline-block" onClick={onDelete}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className="h-5 w-5 m-2 ml-4 text-text-color dark:text-dark-text-color" fill="currentColor">
                  <path d="M432 32H312l-9.4-18.7A24 24 0 0 0 281.1 0H166.8a23.72 23.72 0 0 0-21.4 13.3L136 32H16A16 16 0 0 0 0 48v32a16 16 0 0 0 16 16h416a16 16 0 0 0 16-16V48a16 16 0 0 0-16-16zM53.2 467a48 48 0 0 0 47.9 45h245.8a48 48 0 0 0 47.9-45L384 128H64z" />
                </svg>
                <div className="opacity-0 w-24 bg-accent dark:bg-dark-accent text-text-color dark:text-dark-text-color text-center text-xs rounded-lg py-2 absolute z-10 group-hover:opacity-80 bottom-full left-1/2 transform -translate-x-1/2 px-3 mb-1 pointer-events-none">
                  Delete Post
                  <svg className="absolute text-accent dark:text-dark-accent h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255"><polygon className="fill-current" points="0,0 127.5,127.5 255,0" /></svg>
                </div>
              </button>
            }
          </div>
        </div>
      }
    </main>
  );

}
