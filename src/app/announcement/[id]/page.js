'use client'

import { usePathname } from 'next/navigation';
import { useSupabase } from "@/utils/supabase-provider";
import { useState, useEffect } from 'react';
import { useUser } from "@/utils/useClient";
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import RichTextEditor from '@/components/Editor';
import { convertFromRaw } from 'draft-js';
import { stateToHTML } from 'draft-js-export-html';
import DOMPurify from 'dompurify';

export default function Announcement() {
  const router = useRouter();
  const { supabase } = useSupabase();
  const pathname = usePathname();
  const id = pathname ? pathname.split('/').pop() : null;
  const [announcement, setAnnouncement] = useState(null);
  const [mcUUID, setMcUUID] = useState(null);
  const { user, loading } = useUser(supabase);
  const [admin, setAdmin] = useState(false);
  const [editableAnnouncement, setEditableAnnouncement] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editableTimestamp, setEditableTimestamp] = useState(null);
  const [isVisible, setVisible] = useState(null);
  const [editableTitle, setEditableTitle] = useState('');
  const [editableSummary, setEditableSummary] = useState('');
  const [editableImageUrl, setEditableImageUrl] = useState('');
  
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
      setError(error.message);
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
        const { data: announcement, error } = await supabase
          .from('announcements')
          .select('*')
          .eq('id', id)
          .single();
        if (error) {
          console.error('Error fetching announcement:', error.message);
        } else {
          setAnnouncement(announcement);
          setEditableAnnouncement(announcement);
          setEditableTitle(announcement.title);
          setEditableImageUrl(announcement.image_url);
          setEditableSummary(announcement.summary);
          setEditableTimestamp(announcement.created_at);
          setVisible(announcement.visible);
        }

      }
    }
    fetchData();
  }, [supabase, id]);

  useEffect(() => {
    if (announcement) {
      const fetchUserProfile = async () => {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('mc_uuid')
          .eq('id', announcement.user)
          .single();

        if (error) {
          console.error('Error fetching profile:', error.message);
        } else {
          setMcUUID(profile.mc_uuid);
        }
      };
      fetchUserProfile();
    }
  }, [announcement, supabase]);

  const onEdit = () => {
    setEditMode(true);
  };

  const onAddSection = () => {
    const oldContent = Array.isArray(editableAnnouncement.content) ? editableAnnouncement.content : [];
    const newContent = [
      ...oldContent, 
      { 
        id: Date.now(), 
        subtitle: '', 
        content: '' 
      }
    ];
    setEditableAnnouncement({ ...editableAnnouncement, content: newContent });
  }  
  
  const onRemoveSection = (indexToRemove) => {
    const newContent = editableAnnouncement.content.filter((_, index) => index !== indexToRemove);
    setEditableAnnouncement({ ...editableAnnouncement, content: newContent });
  }

  const onSave = async () => {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .update({
          title: editableTitle,
          content: editableAnnouncement.content,
          summary: editableSummary,
          image_url: editableImageUrl,
          created_at: new Date(editableTimestamp),
        })
        .eq('id', id)
        .select();

      if (error) {
        console.error('Error saving announcement:', error.message);
      } else if (data) {
        setAnnouncement(data[0]);
        setEditMode(false);
      } else {
        console.error('Received null data from the server while saving announcement');
      }
    } catch (error) {
      console.error('Error during onSave:', error);
    }
  };

  const setIsVisible = async () => {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .update({
          visible: !announcement.visible,
        })
        .eq('id', announcement.id)
        .select();

      if (error) {
        console.error('Error updating:', error.message);
      } else if (data && data.length > 0) {
        const updatedAnnouncement = data[0];
        setVisible(updatedAnnouncement.visible);
        setAnnouncement(data[0]);
      } else {
        console.error('Received null data from the server while updating announcement');
      }
    } catch (error) {
      console.error('Error during setIsVisible:', error);
    }
  };

  const onDelete = async () => {
    const confirmDelete = window.confirm('Are you sure you want to delete this announcement?');

    if (!confirmDelete) {
      return;
    }

    const { error } = await supabase
      .from('announcements')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting announcement:', error.message);
    } else {
      router.push('/home');
    }
  };

  if (!announcement) {
    return <div>Loading...</div>;
  }

  const onUploadUrl = async () => {
    const imageUrl = window.prompt("Enter the URL of the image:");
  
    if (!imageUrl || !isValidUrl(imageUrl)) {
      window.alert("You must provide a valid image URL.");
      return;
    }
  
    setEditableImageUrl(imageUrl);
    announcement.image_url = imageUrl;
  };
  
  function isValidUrl(string) {
    try {
      new URL(string);
    } catch (_) {
      return false;  
    }
  
    return true;
  }  

  const onImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file.type.startsWith("image/")) {
      alert("File must be an image.");
      return;
    }
    if (file.size > 1024 * 1024) {
      // 1MB limit
      alert("File size must not exceed 1MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (fileUploadEvent) => {
      const imageUrl = fileUploadEvent.target.result;
      setEditableImageUrl(imageUrl);
      announcement.image_url = imageUrl;
    };

    reader.onerror = () => {
      alert("There was an error reading the file. Please try again.");
    };
    reader.readAsDataURL(file);
  }

  const imageLoader = ({ src, width, quality }) => {
    return `${src}?w=${width}&q=${quality || 75}`;
  };

  return (
    <main className="relative flex flex-col items-center justify-center">
      <h1 className="text-3xl md:text-4xl lg:text-5xl text-center clamp-sm font-bold text-text-color dark:text-dark-text-color m-20">
        {editMode ? (
          <input
            className="focus:outline-none bg-gray-50 border border-gray-300 text-gray-900 rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
            type="text"
            value={editableTitle}
            onChange={e => setEditableTitle(e.target.value)}
          />
        ) : (
          announcement.title
        )}
      </h1>


      <div className="bg-primary overflow-hidden dark:bg-dark-primary w-full px-2">
        <div className="container relative mx-auto bg-secondary dark:bg-dark-secondary my-4 rounded-lg shadow-md overflow-visible">
          <div className="relative">
            <Image
              loader={imageLoader}
              src={announcement.image_url}
              alt="Announcement"
              height={200}
              width={200}
              quality={100}
              className="object-cover object-center w-full h-72 rounded-t-lg"
            />
            {editMode && (
              <div className="absolute bottom-0 right-0 flex">
              <label
                htmlFor="newFileUpload"
                className="p-2 text-gray-900 rounded cursor-pointer hover:text-gray-200 dark:text-gray-400 dark:hover:text-white"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 448 512"
                  className="h-4 w-4"
                  fill="currentColor"
                >
                  <path d="M246.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-128 128c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 109.3V320c0 17.7 14.3 32 32 32s32-14.3 32-32V109.3l73.4 73.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-128-128zM64 352c0-17.7-14.3-32-32-32s-32 14.3-32 32v64c0 53 43 96 96 96H352c53 0 96-43 96-96V352c0-17.7-14.3-32-32-32s-32 14.3-32 32v64c0 17.7-14.3 32-32 32H96c-17.7 0-32-14.3-32-32V352z" />
                </svg>
                <input
                  id="newFileUpload"
                  type="file"
                  accept="image/*"
                  onChange={onImageUpload}
                  style={{ display: "none" }}
                />
              </label>

              <button
                  type="button"
                  className="p-2 text-gray-900 rounded cursor-pointer hover:text-gray-200 dark:text-gray-400 dark:hover:text-white"
                  onClick={onUploadUrl}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 640 512"
                    className="h-4 w-5"
                    fill="currentColor"
                  >
                    <path d="M579.8 267.7c56.5-56.5 56.5-148 0-204.5c-50-50-128.8-56.5-186.3-15.4l-1.6 1.1c-14.4 10.3-17.7 30.3-7.4 44.6s30.3 17.7 44.6 7.4l1.6-1.1c32.1-22.9 76-19.3 103.8 8.6c31.5 31.5 31.5 82.5 0 114L422.3 334.8c-31.5 31.5-82.5 31.5-114 0c-27.9-27.9-31.5-71.8-8.6-103.8l1.1-1.6c10.3-14.4 6.9-34.4-7.4-44.6s-34.4-6.9-44.6 7.4l-1.1 1.6C206.5 251.2 213 330 263 380c56.5 56.5 148 56.5 204.5 0L579.8 267.7zM60.2 244.3c-56.5 56.5-56.5 148 0 204.5c50 50 128.8 56.5 186.3 15.4l1.6-1.1c14.4-10.3 17.7-30.3 7.4-44.6s-30.3-17.7-44.6-7.4l-1.6 1.1c-32.1 22.9-76 19.3-103.8-8.6C74 372 74 321 105.5 289.5L217.7 177.2c31.5-31.5 82.5-31.5 114 0c27.9 27.9 31.5 71.8 8.6 103.9l-1.1 1.6c-10.3 14.4-6.9 34.4 7.4 44.6s34.4 6.9 44.6-7.4l1.1-1.6C433.5 260.8 427 182 377 132c-56.5-56.5-148-56.5-204.5 0L60.2 244.3z" />
                  </svg>
                  <span className="sr-only">Link Image</span>
                </button>
              </div>
            )}
          </div>

          {Array.isArray(editableAnnouncement.content) && editableAnnouncement.content.map((paragraph, i) => {
            const sanitizedHTML = DOMPurify.sanitize(paragraph.content);
            return (
              <div key={paragraph.id} className="relative px-6 py-4">
                {editMode ? (
                  <div>
                    <input
                      className="bg-gray-50 border border-gray-300 text-theme-color font-bold text-xl rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:focus:ring-blue-500 dark:focus:border-blue-500"
                      type="text"
                      placeholder="Section Header"
                      value={editableAnnouncement.content[i].subtitle}
                      onChange={e => {
                        const newContent = [...editableAnnouncement.content];
                        newContent[i].subtitle = e.target.value;
                        setEditableAnnouncement({ ...editableAnnouncement, content: newContent });
                      }}
                    />
                    <RichTextEditor
                      key={paragraph.id}
                      name='editableContent'
                      value={editableAnnouncement.content[i].content}
                      onChange={htmlContent => {
                        const newContent = [...editableAnnouncement.content];
                        newContent[i].content = htmlContent;
                        setEditableAnnouncement({ ...editableAnnouncement, content: newContent });
                      }}
                    />
                    {editableAnnouncement.content.length > 1 && (
                      <button className="w-40 bg-transparent hover:bg-red-500 text-red-700 font-semibold hover:text-white py-2 px-4 border border-red-500 hover:border-transparent rounded" onClick={() => onRemoveSection(i)}>
                        Remove section
                      </button>
                    )}
                  </div>
                ) : (
                  <div>
                    <h2 className="font-bold text-xl mb-2 text-theme-color">{paragraph.subtitle}</h2>
                    <div className="text-text-color dark:text-dark-text-color text-base" dangerouslySetInnerHTML={rawToHTML(sanitizedHTML)} />
                  </div>
                )}
              </div>
            );
          })}
          {editMode && (
            <div className="px-6 py-4">
              <button className="w-40 bg-transparent hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-2 px-4 border border-blue-500 hover:border-transparent rounded" onClick={onAddSection}>
                Add section
              </button>
            </div>
          )}
          <div className="px-6 pt-4 pb-2 flex flex-col items-start text-text-color dark:text-dark-text-color">
            <h1 className="font-bold text-xl mb-2 text-theme-color">Quick Read</h1>
            {editMode ? (
              <div className="border border-gray-200 dark:border-gray-600 px-4 py-2 w-full bg-white rounded-lg dark:bg-gray-800">
                <textarea
                  rows="8"
                  placeholder="A quick summary that displays on the home page."
                  style={{ minHeight: '150px', fontSize: '1rem', lineHeight: '1.5rem' }}
                  className="block w-full px-0 text-sm text-gray-800 bg-white border-0 dark:bg-gray-800 focus:outline-none dark:text-white dark:placeholder-gray-400"
                  type="text"
                  value={editableSummary || ''}
                  onChange={e => setEditableSummary(e.target.value)}
                />
              </div>
            ) : (
              <div className="whitespace-break-spaces">{announcement.summary}</div>
            )}
          </div>
          <div className="px-6 pt-4 pb-2 flex items-center text-text-color dark:text-dark-text-color">
            <div className="absolute bottom-0 right-0">
              {admin && announcement.visible === false &&
                <button className="relative group inline-block" onClick={() => setIsVisible(true)}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 512" className="h-5 w-5 m-2 text-text-color dark:text-dark-text-color" fill="currentColor">
                    <path d="M38.8 5.1C28.4-3.1 13.3-1.2 5.1 9.2S-1.2 34.7 9.2 42.9l592 464c10.4 8.2 25.5 6.3 33.7-4.1s6.3-25.5-4.1-33.7L525.6 386.7c39.6-40.6 66.4-86.1 79.9-118.4c3.3-7.9 3.3-16.7 0-24.6c-14.9-35.7-46.2-87.7-93-131.1C465.5 68.8 400.8 32 320 32c-68.2 0-125 26.3-169.3 60.8L38.8 5.1zM223.1 149.5C248.6 126.2 282.7 112 320 112c79.5 0 144 64.5 144 144c0 24.9-6.3 48.3-17.4 68.7L408 294.5c8.4-19.3 10.6-41.4 4.8-63.3c-11.1-41.5-47.8-69.4-88.6-71.1c-5.8-.2-9.2 6.1-7.4 11.7c2.1 6.4 3.3 13.2 3.3 20.3c0 10.2-2.4 19.8-6.6 28.3l-90.3-70.8zM373 389.9c-16.4 6.5-34.3 10.1-53 10.1c-79.5 0-144-64.5-144-144c0-6.9 .5-13.6 1.4-20.2L83.1 161.5C60.3 191.2 44 220.8 34.5 243.7c-3.3 7.9-3.3 16.7 0 24.6c14.9 35.7 46.2 87.7 93 131.1C174.5 443.2 239.2 480 320 480c47.8 0 89.9-12.9 126.2-32.5L373 389.9z" />
                  </svg>
                  <div className="opacity-0 w-32 bg-accent dark:bg-dark-accent text-text-color dark:text-dark-text-color text-center text-xs rounded-lg py-2 absolute z-10 group-hover:opacity-80 bottom-full left-1/2 transform -translate-x-1/2 px-3 mb-1 pointer-events-none">
                    Make Post Public
                    <svg className="absolute text-accent dark:text-dark-accent h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255"><polygon className="fill-current" points="0,0 127.5,127.5 255,0" /></svg>
                  </div>
                </button>
              }
              {admin && announcement.visible === true &&
                <button className="relative group inline-block" onClick={() => setIsVisible(false)}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512" className="h-5 w-5 m-2 text-text-color dark:text-dark-text-color" fill="currentColor">
                    <path d="M288 32c-80.8 0-145.5 36.8-192.6 80.6C48.6 156 17.3 208 2.5 243.7c-3.3 7.9-3.3 16.7 0 24.6C17.3 304 48.6 356 95.4 399.4C142.5 443.2 207.2 480 288 480s145.5-36.8 192.6-80.6c46.8-43.5 78.1-95.4 93-131.1c3.3-7.9 3.3-16.7 0-24.6c-14.9-35.7-46.2-87.7-93-131.1C433.5 68.8 368.8 32 288 32zM144 256a144 144 0 1 1 288 0 144 144 0 1 1 -288 0zm144-64c0 35.3-28.7 64-64 64c-7.1 0-13.9-1.2-20.3-3.3c-5.5-1.8-11.9 1.6-11.7 7.4c.3 6.9 1.3 13.8 3.2 20.7c13.7 51.2 66.4 81.6 117.6 67.9s81.6-66.4 67.9-117.6c-11.1-41.5-47.8-69.4-88.6-71.1c-5.8-.2-9.2 6.1-7.4 11.7c2.1 6.4 3.3 13.2 3.3 20.3z" />
                  </svg>
                  <div className="opacity-0 w-32 bg-accent dark:bg-dark-accent text-text-color dark:text-dark-text-color text-center text-xs rounded-lg py-2 absolute z-10 group-hover:opacity-80 bottom-full left-1/2 transform -translate-x-1/2 px-3 mb-1 pointer-events-none">
                    Make Post Private
                    <svg className="absolute text-accent dark:text-dark-accent h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255"><polygon className="fill-current" points="0,0 127.5,127.5 255,0" /></svg>
                  </div>
                </button>
              }
              {admin &&
                <button className="relative group inline-block" onClick={onDelete}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className="h-5 w-5 m-2 text-text-color dark:text-dark-text-color" fill="currentColor">
                    <path d="M432 32H312l-9.4-18.7A24 24 0 0 0 281.1 0H166.8a23.72 23.72 0 0 0-21.4 13.3L136 32H16A16 16 0 0 0 0 48v32a16 16 0 0 0 16 16h416a16 16 0 0 0 16-16V48a16 16 0 0 0-16-16zM53.2 467a48 48 0 0 0 47.9 45h245.8a48 48 0 0 0 47.9-45L384 128H64z" />
                  </svg>
                  <div className="opacity-0 w-24 bg-accent dark:bg-dark-accent text-text-color dark:text-dark-text-color text-center text-xs rounded-lg py-2 absolute z-10 group-hover:opacity-80 bottom-full left-1/2 transform -translate-x-1/2 px-3 mb-1 pointer-events-none">
                    Delete Post
                    <svg className="absolute text-accent dark:text-dark-accent h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255"><polygon className="fill-current" points="0,0 127.5,127.5 255,0" /></svg>
                  </div>
                </button>
              }
              {admin && !editMode &&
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
              {admin && editMode &&
                <button className="relative group inline-block" onClick={onSave}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className="h-5 w-5 m-2 text-text-color dark:text-dark-text-color" fill="currentColor">
                    <path d="M64 32C28.7 32 0 60.7 0 96V416c0 35.3 28.7 64 64 64H384c35.3 0 64-28.7 64-64V173.3c0-17-6.7-33.3-18.7-45.3L352 50.7C340 38.7 323.7 32 306.7 32H64zm0 96c0-17.7 14.3-32 32-32H288c17.7 0 32 14.3 32 32v64c0 17.7-14.3 32-32 32H96c-17.7 0-32-14.3-32-32V128zM224 288a64 64 0 1 1 0 128 64 64 0 1 1 0-128z" />
                  </svg>

                  <div className="opacity-0 w-24 bg-accent dark:bg-dark-accent text-text-color dark:text-dark-text-color text-center text-xs rounded-lg py-2 absolute z-10 group-hover:opacity-80 bottom-full left-1/2 transform -translate-x-1/2 px-3 mb-1 pointer-events-none">
                    Save Post
                    <svg className="absolute text-accent dark:text-dark-accent h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255"><polygon className="fill-current" points="0,0 127.5,127.5 255,0" /></svg>
                  </div>
                </button>
              }
            </div>
            <img className="h-8 w-8 rounded-full mr-4" src={`https://cravatar.eu/avatar/${mcUUID || 'default'}/64.png`} alt="User Icon" />
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" className="h-4 w-4 mr-2" fill="currentColor">
              <path d="M128 0c17.7 0 32 14.3 32 32V64H288V32c0-17.7 14.3-32 32-32s32 14.3 32 32V64h48c26.5 0 48 21.5 48 48v48H0V112C0 85.5 21.5 64 48 64H96V32c0-17.7 14.3-32 32-32zM0 192H448V464c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V192zm64 80v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H80c-8.8 0-16 7.2-16 16zm128 0v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H208c-8.8 0-16 7.2-16 16zm144-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H336zM64 400v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H80c-8.8 0-16 7.2-16 16zm144-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H208zm112 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H336c-8.8 0-16 7.2-16 16z" />
            </svg>
            <span className="text-sm">
              {editMode ? (
                <input
                  className="bg-gray-50 focus:outline-none border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                  type="datetime-local"
                  value={new Date(editableTimestamp).toISOString().slice(0, 16)}
                  onChange={e => setEditableTimestamp(e.target.value)}
                />
              ) : (
                new Date(announcement.created_at).toLocaleString()
              )}
            </span>

          </div>
        </div>
      </div>
    </main>
  );

}

