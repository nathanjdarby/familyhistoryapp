'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Photo } from '../../types';
import { useFamilyData } from '@/hooks/useFamilyData';

interface PhotoGalleryProps {
  photos: Photo[];
}

export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const { data, updatePhoto, removePhoto } = useFamilyData();
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Edit State
  const [editCaption, setEditCaption] = useState('');
  const [editTags, setEditTags] = useState<string[]>([]);

  if (photos.length === 0) {
    return (
      <div className="bg-gray-50 rounded-xl p-8 text-center text-gray-500 border border-dashed border-gray-200 font-serif italic">
        No visual evidence has been inscribed in this album.
      </div>
    );
  }

  const startEdit = () => {
    if (!selectedPhoto) return;
    setEditCaption(selectedPhoto.caption || '');
    setEditTags(selectedPhoto.tags || []);
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!selectedPhoto) return;
    await updatePhoto(selectedPhoto.id, {
      caption: editCaption,
      tags: editTags
    });
    // Refresh local state to show updates
    setSelectedPhoto({ ...selectedPhoto, caption: editCaption, tags: editTags });
    setIsEditing(false);
  };

  const handleDelete = async () => {
    if (!selectedPhoto || !confirm('Are you certain you wish to purge this image from the archive?')) return;
    await removePhoto('', selectedPhoto.id);
    setSelectedPhoto(null);
    setIsEditing(false);
  };

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {photos.map((photo) => (
          <div 
            key={photo.id} 
            onClick={() => setSelectedPhoto(photo)}
            className="group relative aspect-square bg-gray-100 cursor-pointer overflow-hidden border border-black/5 hover:border-black transition-all"
          >
            <Image
              src={photo.url}
              alt={photo.caption || 'Family photo'}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
            {photo.caption && (
              <div className="absolute inset-x-0 bottom-0 bg-black/60 p-2 text-white text-[10px] font-bold uppercase tracking-tight opacity-0 group-hover:opacity-100 transition-opacity truncate">
                {photo.caption}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {selectedPhoto && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/5" onClick={() => !isEditing && setSelectedPhoto(null)}></div>
          
          <div className="relative w-full h-full flex flex-col md:flex-row bg-white shadow-2xl z-10 overflow-hidden">
            {/* Left: Image */}
            <div className="relative flex-grow bg-black flex items-center justify-center p-4">
              <button 
                className="absolute top-6 left-6 text-white/50 hover:text-white transition-colors z-[110] flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"
                onClick={() => setSelectedPhoto(null)}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Archive
              </button>

              <div className="relative w-full h-full">
                <Image
                  src={selectedPhoto.url}
                  alt={selectedPhoto.caption || 'Full size photo'}
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </div>

            {/* Right: Info / Edit Panel */}
            <div className="w-full md:w-96 bg-white border-l border-black/10 flex flex-col overflow-y-auto">
              <div className="p-8 flex-grow space-y-10">
                {!isEditing ? (
                  <>
                    <div className="space-y-4">
                      <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Description</h3>
                      <p className="font-serif text-2xl font-black text-black leading-tight italic">
                        {selectedPhoto.caption || "No description recorded."}
                      </p>
                      {selectedPhoto.date && (
                        <p className="text-xs font-bold text-amber-800 uppercase tracking-widest">
                          {new Date(selectedPhoto.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                      )}
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Tagged Individuals</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedPhoto.tags && selectedPhoto.tags.length > 0 ? (
                          selectedPhoto.tags.map(tid => {
                            const p = data.persons.find(per => per.id === tid);
                            return p ? (
                              <Link key={tid} href={`/person/${tid}`} className="px-3 py-1 bg-gray-50 border border-gray-200 text-[10px] font-black uppercase tracking-tight hover:bg-black hover:text-white transition-colors">
                                {p.firstName} {p.lastName}
                              </Link>
                            ) : null;
                          })
                        ) : (
                          <p className="text-xs text-gray-400 italic">No tags currently linked.</p>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300 text-black">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-black border-b border-black pb-2">Amend Evidence Details</h3>
                    
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase text-gray-400">Caption</label>
                      <textarea 
                        value={editCaption} 
                        onChange={e => setEditCaption(e.target.value)}
                        className="w-full p-3 border border-gray-200 text-sm font-serif italic outline-none focus:border-black"
                        rows={4}
                      />
                    </div>

                    <div className="space-y-4">
                      <label className="text-[9px] font-black uppercase text-gray-400">Tag Family Members</label>
                      <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto no-scrollbar border border-gray-100 p-2">
                        {data.persons.map(p => (
                          <label key={p.id} className="flex items-center gap-3 cursor-pointer group">
                            <input 
                              type="checkbox" 
                              checked={editTags.includes(p.id)}
                              onChange={(e) => {
                                if (e.target.checked) setEditTags([...editTags, p.id]);
                                else setEditTags(editTags.filter(tid => tid !== p.id));
                              }}
                              className="w-4 h-4 rounded-none border-gray-300 text-black focus:ring-black"
                            />
                            <span className="text-[10px] font-bold uppercase text-gray-600 group-hover:text-black">
                              {p.firstName} {p.lastName}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Bar */}
              <div className="p-8 border-t border-black/5 bg-gray-50 flex flex-col gap-3">
                {!isEditing ? (
                  <>
                    <button 
                      onClick={startEdit}
                      className="w-full py-3 bg-black text-white text-[10px] font-black uppercase tracking-widest hover:bg-gray-800 transition-all"
                    >
                      Amend Record
                    </button>
                    <button 
                      onClick={handleDelete}
                      className="w-full py-3 border border-red-200 text-red-800 text-[10px] font-black uppercase tracking-widest hover:bg-red-50 transition-all"
                    >
                      Purge Evidence
                    </button>
                  </>
                ) : (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setIsEditing(false)}
                      className="flex-grow py-3 border border-black text-black text-[10px] font-black uppercase tracking-widest hover:bg-gray-100 transition-all"
                    >
                      Discard
                    </button>
                    <button 
                      onClick={handleSave}
                      className="flex-grow py-3 bg-black text-white text-[10px] font-black uppercase tracking-widest hover:bg-gray-800 transition-all"
                    >
                      Commit
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
