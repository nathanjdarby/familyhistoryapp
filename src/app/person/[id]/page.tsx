'use client';

import { use, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useFamilyData } from '@/hooks/useFamilyData';
import { PhotoGallery } from '@/components/ui/PhotoGallery';
import { Person, Photo, RelationshipType, RelationshipSubType, Gender, LifeEvent, Source } from '@/types';
import { convertToWebP } from '@/lib/image-utils';
import { uploadImage } from '@/lib/storage';
import { ImageCropper } from '@/components/ui/ImageCropper';

interface PageProps {
  params: Promise<{ id: string }>;
}

// Fixed: Move QuickAddSelect outside to prevent re-rendering focus issues
const QuickAddSelect = ({ 
  isAddingRelation, 
  showQuickCreate, 
  setShowQuickCreate, 
  selectedTargetId, 
  setSelectedTargetId, 
  otherPeople, 
  quickCreate, 
  setQuickCreate, 
  relDetails, 
  setRelDetails, 
  handleQuickAddRelation, 
  setIsAddingRelation,
  editingRelId
}: any) => (
  <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-100 animate-in fade-in slide-in-from-top-2 duration-200">
    <div className="flex items-center justify-between mb-3 border-b border-amber-100/50 pb-2">
      <span className="text-[10px] font-black uppercase tracking-widest text-amber-800">
        {editingRelId ? 'Edit' : 'Link'} {isAddingRelation.type === 'CHILD' ? 'a Child' : isAddingRelation.type.replace('_', ' ')}
      </span>
      {!editingRelId && (
        <button 
          onClick={() => setShowQuickCreate(!showQuickCreate)}
          className="text-[10px] font-bold text-amber-600 hover:text-amber-800 uppercase underline underline-offset-2"
        >
          {showQuickCreate ? 'Pick Existing' : 'Create New'}
        </button>
      )}
    </div>

    <div className="space-y-4">
      {!editingRelId && (
        !showQuickCreate ? (
          <select
            value={selectedTargetId}
            onChange={(e) => setSelectedTargetId(e.target.value)}
            className="w-full text-xs px-2 py-2 border border-gray-200 rounded-lg outline-none bg-white text-black"
          >
            <option value="">Select from archive...</option>
            {otherPeople.map((p: any) => (
              <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
            ))}
          </select>
        ) : (
          <div className="grid grid-cols-2 gap-2 text-black">
            <input
              type="text"
              placeholder="First Name"
              value={quickCreate.firstName}
              onChange={e => setQuickCreate({...quickCreate, firstName: e.target.value})}
              className="text-xs px-2 py-2 border border-gray-200 rounded-lg outline-none"
            />
            <input
              type="text"
              placeholder="Last Name"
              value={quickCreate.lastName}
              onChange={e => setQuickCreate({...quickCreate, lastName: e.target.value})}
              className="text-xs px-2 py-2 border border-gray-200 rounded-lg outline-none"
            />
          </div>
        )
      )}

      <div className="grid grid-cols-2 gap-2 text-black">
        <div>
          <label className="text-[8px] font-black text-gray-400 uppercase">Type</label>
          <select
            value={relDetails.subType}
            onChange={e => setRelDetails({...relDetails, subType: e.target.value as RelationshipSubType})}
            className="w-full text-xs px-2 py-1.5 border border-gray-200 rounded outline-none bg-white"
          >
            {isAddingRelation.type === 'SPOUSE' ? (
              <>
                <option value="BIOLOGICAL">Spouse (Marriage)</option>
                <option value="PARTNER">Partner</option>
                <option value="ENGAGED">Engaged</option>
                <option value="FORMER_SPOUSE">Former Spouse</option>
              </>
            ) : (
              <>
                <option value="BIOLOGICAL">Biological</option>
                <option value="ADOPTIVE">Adoptive</option>
                <option value="STEP">Step</option>
                <option value="FOSTER">Foster</option>
              </>
            )}
          </select>
        </div>
        <div>
          <label className="text-[8px] font-black text-gray-400 uppercase">{isAddingRelation.type === 'SPOUSE' ? 'Marriage Date' : 'Birth/Link Date'}</label>
          <input
            type="date"
            value={relDetails.startDate}
            onChange={e => setRelDetails({...relDetails, startDate: e.target.value})}
            className="w-full text-xs px-2 py-1.5 border border-gray-200 rounded outline-none"
          />
        </div>
      </div>

      <div className="text-black">
        <label className="text-[8px] font-black text-gray-400 uppercase">Location / Place</label>
        <input
          type="text"
          placeholder="e.g. St. Mary's Church, Newport"
          value={relDetails.location}
          onChange={e => setRelDetails({...relDetails, location: e.target.value})}
          className="w-full text-xs px-2 py-1.5 border border-gray-200 rounded outline-none"
        />
      </div>

      <div>
        <label className="text-[8px] font-black text-gray-400 uppercase">Notes</label>
        <textarea
          placeholder="Notes about this relationship..."
          value={relDetails.notes}
          onChange={e => setRelDetails({...relDetails, notes: e.target.value})}
          className="w-full text-xs px-2 py-1.5 border border-gray-200 rounded outline-none text-black"
          rows={2}
        ></textarea>
      </div>

      <button
        onClick={handleQuickAddRelation}
        disabled={(!editingRelId && !showQuickCreate && !selectedTargetId) || (showQuickCreate && (!quickCreate.firstName || !quickCreate.lastName))}
        className="w-full text-[10px] bg-amber-800 text-white px-4 py-2 rounded-lg font-bold uppercase disabled:opacity-50"
      >
        {editingRelId ? 'Update Record' : (showQuickCreate ? 'Create & Link' : 'Confirm Link')}
      </button>
    </div>
    
    <button
      onClick={() => {
        setIsAddingRelation({ ...isAddingRelation, active: false });
        setSelectedTargetId('');
        setShowQuickCreate(false);
      }}
      className="w-full text-center text-[10px] text-gray-400 font-bold uppercase mt-3 hover:text-gray-600"
    >
      Cancel
    </button>
  </div>
);

const InfoRow = ({ label, value }: { label: string, value?: string | null }) => (
  value ? (
    <div className="py-3 border-b border-gray-100 flex justify-between gap-4 text-black">
      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 shrink-0">{label}</span>
      <span className="text-sm font-medium text-gray-900 text-right">{value}</span>
    </div>
  ) : null
);

export default function PersonPage({ params }: PageProps) {
  const { id } = use(params);
  const { 
    data,
    getPerson, 
    getParents, 
    getChildren, 
    getSpouses, 
    getSiblings,
    addPhoto, 
    addRelationship,
    updateRelationship,
    removeRelationship,
    addPerson,
    addLifeEvent,
    updateLifeEvent,
    loading,
    focusPersonId,
    setFocusPersonId,
    getRelationToFocus
  } = useFamilyData();

  const [activeTab, setActiveTab] = useState<'family' | 'story' | 'facts' | 'timeline' | 'gallery' | 'research'>('family');
  
  // Forms & Modal states
  const [isAddingPhoto, setIsAddingPhoto] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [selectedTimelineEventId, setSelectedTimelineEventId] = useState('');
  const [taggedPersonIds, setTaggedPersonIds] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Cropper State
  const [cropperSrc, setCropperSrc] = useState<string | null>(null);

  const [isAddingRelation, setIsAddingRelation] = useState<{type: RelationshipType | 'CHILD', active: boolean}>({ type: 'SPOUSE', active: false });
  const [editingRelId, setEditingRelId] = useState<string | null>(null);
  const [selectedTargetId, setSelectedTargetId] = useState('');
  const [showQuickCreate, setShowQuickCreate] = useState(false);
  const [quickCreate, setQuickCreate] = useState({ firstName: '', lastName: '', gender: 'O' as Gender });
  const [relDetails, setRelDetails] = useState({
    subType: 'BIOLOGICAL' as RelationshipSubType,
    startDate: '',
    endDate: '',
    location: '',
    notes: ''
  });

  const person = getPerson(id);
  const parents = getParents(id);
  const children = getChildren(id);
  const spouses = getSpouses(id);
  const siblings = getSiblings(id);
  const relationToFocus = getRelationToFocus(id);
  const isFocusPerson = focusPersonId === id;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-pulse text-amber-800 font-serif text-xl italic tracking-widest uppercase">
          Opening Archive...
        </div>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-serif font-bold text-gray-900 mb-4 tracking-tight">Record Not Found</h2>
        <p className="text-gray-600 mb-8 font-serif italic">This individual has not yet been inscribed in our registry.</p>
        <Link href="/" className="px-8 py-3 bg-black text-white rounded-none font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors">
          Return to Registry
        </Link>
      </div>
    );
  }

  const birthYear = person.birthDate ? new Date(person.birthDate).getFullYear() : null;
  const deathYear = person.deathDate ? new Date(person.deathDate).getFullYear() : null;

  const calculateAge = () => {
    if (!person.birthDate) return null;
    const birthDate = new Date(person.birthDate);
    const endDate = person.deathDate ? new Date(person.deathDate) : new Date();
    let age = endDate.getFullYear() - birthDate.getFullYear();
    const m = endDate.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && endDate.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const age = calculateAge();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    const reader = new FileReader();
    reader.addEventListener('load', () => {
      setCropperSrc(reader.result as string);
    });
    reader.readAsDataURL(files[0]);
  };

  const onCropComplete = async (croppedBlob: Blob) => {
    setCropperSrc(null);
    setIsUploading(true);
    try {
      const publicUrl = await uploadImage(croppedBlob, `gallery/${person.id}`);
      
      // 1. Add to Gallery with Tags
      await addPhoto(person.id, { 
        url: publicUrl, 
        caption: newPhotoCaption, 
        date: new Date().toISOString(),
        tags: taggedPersonIds
      });
      
      // 2. Attach to Life Event if selected
      if (selectedTimelineEventId) {
        if (selectedTimelineEventId.startsWith('marr_')) {
          const relId = selectedTimelineEventId.replace('marr_', '');
          const rel = data.relationships.find(r => r.id === relId);
          if (rel) {
            await updateRelationship({ ...rel, mediaUrl: publicUrl });
          }
        } else {
          const eventToUpdate = person.lifeEvents?.find(le => le.id === selectedTimelineEventId);
          if (eventToUpdate) {
            await updateLifeEvent({ ...eventToUpdate, mediaUrl: publicUrl });
          }
        }
      }

      setNewPhotoCaption('');
      setSelectedTimelineEventId('');
      setTaggedPersonIds([]);
      setIsAddingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) { 
      console.error(err);
      alert('Upload failed'); 
    } finally { 
      setIsUploading(false); 
    }
  };

  const handleQuickAddRelation = async () => {
    if (editingRelId) {
      await updateRelationship({
        id: editingRelId,
        subType: relDetails.subType,
        startDate: relDetails.startDate,
        endDate: relDetails.endDate,
        location: relDetails.location,
        notes: relDetails.notes
      });
      setEditingRelId(null);
    } else {
      let targetId = selectedTargetId;
      if (showQuickCreate) {
        const newP = await addPerson({ ...quickCreate, photos: [], lifeStatus: 'UNKNOWN' });
        if (newP) targetId = newP.id; else return;
      }
      if (!targetId) return;

      const type = isAddingRelation.type === 'CHILD' ? 'PARENT_CHILD' : isAddingRelation.type;
      const p1 = isAddingRelation.type === 'CHILD' ? id : targetId;
      const p2 = isAddingRelation.type === 'CHILD' ? targetId : id;

      await addRelationship({ 
        type, 
        subType: relDetails.subType,
        person1Id: p1, 
        person2Id: p2,
        startDate: relDetails.startDate,
        endDate: relDetails.endDate,
        location: relDetails.location,
        notes: relDetails.notes
      });
    }

    setSelectedTargetId('');
    setRelDetails({ subType: 'BIOLOGICAL', startDate: '', endDate: '', location: '', notes: '' });
    setShowQuickCreate(false);
    setIsAddingRelation({ ...isAddingRelation, active: false });
  };

  const handleEditRel = (rel: any, targetPersonId: string, type: RelationshipType | 'CHILD') => {
    setEditingRelId(rel.id);
    setRelDetails({
      subType: rel.subType || 'BIOLOGICAL',
      startDate: rel.startDate || '',
      endDate: rel.endDate || '',
      location: rel.location || '',
      notes: rel.notes || ''
    });
    setIsAddingRelation({ type, active: true });
  };

  const otherPeople = data.persons.filter(p => p.id !== id);

  return (
    <div className="bg-white min-h-screen">
      {cropperSrc && (
        <ImageCropper
          imageSrc={cropperSrc}
          aspect={4 / 3} // Default for gallery photos
          onCropComplete={onCropComplete}
          onCancel={() => setCropperSrc(null)}
        />
      )}

      {/* 1. HEADER SECTION */}
      <header className="bg-gray-50 border-b border-black/5 pt-12 pb-8">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row gap-10 items-center md:items-end">
            <div className="relative w-48 aspect-[3/4] border-[3px] border-white shadow-xl rotate-[-1deg] bg-gray-200 shrink-0 overflow-hidden">
              {person.profileImage ? (
                <Image src={person.profileImage} alt={person.firstName} fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 font-serif italic uppercase text-xs">No Portrait</div>
              )}
            </div>
            
            <div className="flex-grow text-center md:text-left space-y-2 pb-2 text-black">
              <div className="flex flex-wrap items-baseline gap-3 justify-center md:justify-start">
                <h1 className="text-5xl font-serif font-black text-black tracking-tight leading-none">
                  {person.firstName} {person.lastName}
                </h1>
                {person.nickname && <span className="text-2xl font-serif italic text-gray-400">({person.nickname})</span>}
                {relationToFocus && !isFocusPerson && (
                  <span className="text-[10px] bg-black text-white px-3 py-1 font-black uppercase tracking-widest ml-2">
                    {relationToFocus}
                  </span>
                )}
              </div>
              
              <div className="flex items-center gap-4 justify-center md:justify-start text-sm font-bold uppercase tracking-widest text-amber-800">
                <span>{birthYear || '????'} &mdash; {person.deathDate ? deathYear : (person.lifeStatus === 'LIVING' ? 'PRESENT' : '????')}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                <span>{person.mainRole || 'Family Member'}</span>
                {age !== null && (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                    <span className="text-gray-500">AGE {age}</span>
                  </>
                )}
              </div>

              <p className="text-lg font-serif italic text-gray-600 max-w-2xl leading-relaxed">
                {person.shortSummary || "An essential leaf on the Darby family tree."}
              </p>
            </div>

            <div className="pb-2 text-black flex flex-col gap-3">
              {!isFocusPerson && (
                <button 
                  onClick={() => setFocusPersonId(id)}
                  className="px-6 py-2 bg-amber-800 text-white text-[10px] font-black uppercase tracking-widest hover:bg-amber-900 transition-all shadow-lg"
                >
                  Set as Primary
                </button>
              )}
              <Link 
                href={`/person/manage/${person.id}`}
                className="px-6 py-2 border-2 border-black text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all text-center"
              >
                Modify Record
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* TABS */}
      <nav className="sticky top-16 z-40 bg-white border-b border-black/10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex overflow-x-auto no-scrollbar gap-8">
            {[
              { id: 'family', label: 'Connections' },
              { id: 'story', label: 'Story' },
              { id: 'facts', label: 'Vital Records' },
              { id: 'timeline', label: 'Timeline' },
              { id: 'gallery', label: 'Photo Album' },
              { id: 'research', label: 'Registry Notes' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 text-[10px] font-black uppercase tracking-[0.2em] border-b-2 transition-all whitespace-nowrap ${
                  activeTab === tab.id ? 'border-black text-black' : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* STORY TAB */}
        {activeTab === 'story' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 animate-in fade-in duration-500">
            <div className="md:col-span-2 space-y-12">
              <section>
                <h2 className="text-xs font-black uppercase tracking-[0.3em] text-gray-400 mb-6 flex items-center gap-4">
                  The Life Story <div className="h-[1px] bg-gray-100 flex-grow"></div>
                </h2>
                <div className="prose prose-lg font-serif text-gray-800 leading-loose max-w-none first-letter:text-5xl first-letter:font-black first-letter:mr-3 first-letter:float-left first-letter:text-black">
                  {person.bio || "The narrative of this life is yet to be fully transcribed."}
                </div>
              </section>

              {person.personalityNotes && (
                <section className="bg-amber-50/30 p-8 border-l-4 border-amber-800/20">
                  <h3 className="text-xs font-black uppercase tracking-widest text-amber-900/40 mb-4">Character & Disposition</h3>
                  <p className="font-serif italic text-gray-700 leading-relaxed text-lg text-black">{person.personalityNotes}</p>
                </section>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                {person.significantAchievements && (
                  <div>
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Significant Achievements</h3>
                    <p className="text-sm text-gray-700 leading-relaxed text-black">{person.significantAchievements}</p>
                  </div>
                )}
                {person.favoriteSayings && (
                  <div>
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">Known Phrases</h3>
                    <p className="text-lg font-serif italic text-gray-800 text-black">&ldquo;{person.favoriteSayings}&rdquo;</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-10">
              <div className="bg-gray-50 p-6 space-y-6 border border-gray-100 shadow-sm text-black">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 border-b border-gray-200 pb-2">Human Details</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter mb-1">Interests</p>
                    <p className="text-sm text-gray-900 font-medium">{person.hobbies || "Unknown"}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter mb-1">Occupation</p>
                    <p className="text-sm text-gray-900 font-medium">{person.occupation || "Unknown"}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter mb-1">Education</p>
                    <p className="text-sm text-gray-900 font-medium">{person.education || "Unknown"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FACTS TAB */}
        {activeTab === 'facts' && (
          <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <section className="bg-white border border-gray-200 p-8 shadow-sm text-black">
                <h2 className="text-xs font-black uppercase tracking-[0.2em] border-b border-black pb-4 mb-6 text-black">Identity Records</h2>
                <div className="space-y-1 text-black">
                  <InfoRow label="Full Name" value={`${person.firstName} ${person.middleNames || ''} ${person.lastName}`} />
                  <InfoRow label="Maiden Name" value={person.maidenName} />
                  <InfoRow label="Other Names" value={person.otherSurnames} />
                  <InfoRow label="Title" value={person.title} />
                  <InfoRow label="Gender" value={person.gender === 'M' ? 'Male' : person.gender === 'F' ? 'Female' : 'Other'} />
                  <InfoRow label="Pronouns" value={person.pronouns} />
                  <InfoRow label="Nationality" value={person.nationality} />
                  <InfoRow label="Ethnicity" value={person.ethnicity} />
                  <InfoRow label="Religion" value={person.religion} />
                  <InfoRow label="Languages" value={person.languages} />
                </div>
              </section>

              <section className="bg-white border border-gray-200 p-8 shadow-sm">
                <h2 className="text-xs font-black uppercase tracking-[0.2em] text-black border-b border-black pb-4 mb-6">Vital Statistics</h2>
                <div className="space-y-1 text-black">
                  <InfoRow label="Status" value={person.lifeStatus} />
                  <InfoRow label="Birth Date" value={person.birthDate} />
                  <InfoRow label="Birth Place" value={person.birthPlace} />
                  <InfoRow label="Death Date" value={person.deathDate} />
                  <InfoRow label="Death Place" value={person.deathPlace} />
                  <InfoRow label="Cause of Death" value={person.causeOfDeath} />
                  <InfoRow label="Burial Details" value={person.burialDetails} />
                  <InfoRow label="Adoption Status" value={person.adoptionStatus} />
                  <InfoRow label="Immigration" value={person.immigrationStatus} />
                  <InfoRow label="Citizenships" value={person.citizenships} />
                </div>
              </section>
            </div>
          </div>
        )}

        {/* FAMILY TAB */}
        {activeTab === 'family' && (
          <div className="space-y-16 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 text-black">
              {/* Parents & Siblings Column */}
              <section>
                <div className="flex items-center justify-between border-b border-black pb-3 mb-6">
                  <h2 className="text-[10px] font-black uppercase tracking-widest text-black">Parents</h2>
                  {!isAddingRelation.active && (
                    <button onClick={() => setIsAddingRelation({ type: 'PARENT_CHILD', active: true })} className="text-[10px] font-bold text-amber-800 uppercase">+ Link</button>
                  )}
                </div>
                {parents.length > 0 ? (
                  <div className="space-y-6">
                    {parents.map(({ person: p, rel }) => (
                      <div key={p.id} className="space-y-2 group/rel text-black">
                        <Link href={`/person/${p.id}`} className="flex items-center gap-4 group bg-gray-50 p-3 hover:bg-black hover:text-white transition-all">
                          <div className="w-12 h-16 relative bg-gray-200 border border-white">
                            {p.profileImage && <Image src={p.profileImage} alt={p.firstName} fill className="object-cover" />}
                          </div>
                          <div>
                            <p className="text-[11px] font-black uppercase tracking-tight">{p.firstName} {p.lastName}</p>
                            <p className="text-[9px] font-bold text-gray-400 group-hover:text-gray-300 uppercase mt-0.5">{rel.subType || 'Parent'}</p>
                          </div>
                        </Link>
                        <div className="flex gap-3 px-1 opacity-0 group-hover/rel:opacity-100 transition-opacity">
                          <button onClick={() => handleEditRel(rel, p.id, 'PARENT_CHILD')} className="text-[9px] font-black uppercase text-amber-800 hover:underline">Edit</button>
                          <button onClick={() => removeRelationship(rel.id)} className="text-[9px] font-black uppercase text-red-800 hover:underline">Remove</button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : !isAddingRelation.active && <p className="text-xs text-gray-400 italic">No maternal or paternal records linked.</p>}
                {isAddingRelation.active && isAddingRelation.type === 'PARENT_CHILD' && (
                  <QuickAddSelect 
                    isAddingRelation={isAddingRelation}
                    showQuickCreate={showQuickCreate}
                    setShowQuickCreate={setShowQuickCreate}
                    selectedTargetId={selectedTargetId}
                    setSelectedTargetId={setSelectedTargetId}
                    otherPeople={otherPeople}
                    quickCreate={quickCreate}
                    setQuickCreate={setQuickCreate}
                    relDetails={relDetails}
                    setRelDetails={setRelDetails}
                    handleQuickAddRelation={handleQuickAddRelation}
                    setIsAddingRelation={setIsAddingRelation}
                    editingRelId={editingRelId}
                  />
                )}

                {/* Siblings */}
                <div className="mt-12">
                  <div className="flex items-center justify-between border-b border-black/10 pb-3 mb-6">
                    <h2 className="text-[10px] font-black uppercase tracking-widest text-gray-400">Siblings</h2>
                  </div>
                  {siblings.length > 0 ? (
                    <div className="space-y-4">
                      {siblings.map((s: any) => (
                        <Link key={s.person.id} href={`/person/${s.person.id}`} className="flex items-center gap-4 group bg-white border border-gray-100 p-3 hover:bg-black hover:text-white transition-all shadow-sm">
                          <div className="w-10 h-12 relative bg-gray-200 border border-white shrink-0">
                            {s.person.profileImage && <Image src={s.person.profileImage} alt={s.person.firstName} fill className="object-cover" />}
                          </div>
                          <div>
                            <p className="text-[11px] font-black uppercase tracking-tight text-black">{s.person.firstName} {s.person.lastName}</p>
                            <p className="text-[9px] font-bold text-gray-400 group-hover:text-gray-300 uppercase mt-0.5">{s.type}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : <p className="text-xs text-gray-400 italic text-center py-4 bg-gray-50/50">No siblings identified in the registry.</p>}
                </div>
              </section>

              {/* Spouses */}
              <section className="text-black">
                <div className="flex items-center justify-between border-b border-black pb-3 mb-6">
                  <h2 className="text-[10px] font-black uppercase tracking-widest text-black">Partners</h2>
                  {!isAddingRelation.active && (
                    <button onClick={() => setIsAddingRelation({ type: 'SPOUSE', active: true })} className="text-[10px] font-bold text-amber-800 uppercase">+ Link</button>
                  )}
                </div>
                {spouses.length > 0 ? (
                  <div className="space-y-6">
                    {spouses.map(({ person: p, rel }) => (
                      <div key={p.id} className="space-y-3 group/rel text-black">
                        <Link href={`/person/${p.id}`} className="flex items-center gap-4 group bg-gray-50 p-3 hover:bg-black hover:text-white transition-all">
                          <div className="w-12 h-16 relative bg-gray-200 border border-white">
                            {p.profileImage && <Image src={p.profileImage} alt={p.firstName} fill className="object-cover" />}
                          </div>
                          <div>
                            <p className="text-[11px] font-black uppercase tracking-tight">{p.firstName} {p.lastName}</p>
                            <p className="text-[9px] font-bold text-gray-400 group-hover:text-gray-300 uppercase mt-0.5">{rel.subType || 'Spouse'}</p>
                          </div>
                        </Link>
                        {(rel.startDate || rel.location || rel.notes) && (
                          <div className="pl-4 border-l-2 border-amber-100 space-y-1">
                            {rel.startDate && (
                              <p className="text-[10px] text-gray-500 font-serif italic">
                                Married: {new Date(rel.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                              </p>
                            )}
                            {rel.location && (
                              <p className="text-[10px] text-gray-500 font-serif italic">
                                Place: {rel.location}
                              </p>
                            )}
                            {rel.notes && (
                              <p className="text-[10px] text-gray-600 mt-2 leading-relaxed">
                                {rel.notes}
                              </p>
                            )}
                          </div>
                        )}
                        <div className="flex gap-3 px-1 opacity-0 group-hover/rel:opacity-100 transition-opacity">
                          <button onClick={() => handleEditRel(rel, p.id, 'SPOUSE')} className="text-[9px] font-black uppercase text-amber-800 hover:underline">Edit</button>
                          <button onClick={() => removeRelationship(rel.id)} className="text-[9px] font-black uppercase text-red-800 hover:underline">Remove</button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : !isAddingRelation.active && <p className="text-xs text-gray-400 italic">No partners recorded.</p>}
                {isAddingRelation.active && isAddingRelation.type === 'SPOUSE' && (
                  <QuickAddSelect 
                    isAddingRelation={isAddingRelation}
                    showQuickCreate={showQuickCreate}
                    setShowQuickCreate={setShowQuickCreate}
                    selectedTargetId={selectedTargetId}
                    setSelectedTargetId={setSelectedTargetId}
                    otherPeople={otherPeople}
                    quickCreate={quickCreate}
                    setQuickCreate={setQuickCreate}
                    relDetails={relDetails}
                    setRelDetails={setRelDetails}
                    handleQuickAddRelation={handleQuickAddRelation}
                    setIsAddingRelation={setIsAddingRelation}
                    editingRelId={editingRelId}
                  />
                )}
              </section>

              {/* Children */}
              <section className="text-black">
                <div className="flex items-center justify-between border-b border-black pb-3 mb-6">
                  <h2 className="text-[10px] font-black uppercase tracking-widest text-black">Children</h2>
                  {!isAddingRelation.active && (
                    <button onClick={() => setIsAddingRelation({ type: 'CHILD', active: true })} className="text-[10px] font-bold text-amber-800 uppercase">+ Link</button>
                  )}
                </div>
                {children.length > 0 ? (
                  <div className="space-y-6 text-black">
                    {children.map(({ person: p, rel }) => (
                      <div key={p.id} className="space-y-2 group/rel text-black">
                        <Link href={`/person/${p.id}`} className="flex items-center gap-4 group bg-gray-50 p-3 hover:bg-black hover:text-white transition-all text-black">
                          <div className="w-12 h-16 relative bg-gray-200 border border-white text-black">
                            {p.profileImage && <Image src={p.profileImage} alt={p.firstName} fill className="object-cover text-black" />}
                          </div>
                          <div>
                            <p className="text-[11px] font-black uppercase tracking-tight text-black">{p.firstName} {p.lastName}</p>
                            <p className="text-[9px] font-bold text-gray-400 group-hover:text-gray-300 uppercase mt-0.5 text-black">{rel.subType || 'Child'}</p>
                          </div>
                        </Link>
                        <div className="flex gap-3 px-1 opacity-0 group-hover/rel:opacity-100 transition-opacity text-black">
                          <button onClick={() => handleEditRel(rel, p.id, 'CHILD')} className="text-[9px] font-black uppercase text-amber-800 hover:underline">Edit</button>
                          <button onClick={() => removeRelationship(rel.id)} className="text-[9px] font-black uppercase text-red-800 hover:underline">Remove</button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : !isAddingRelation.active && <p className="text-xs text-gray-400 italic">No descendants recorded.</p>}
                {isAddingRelation.active && isAddingRelation.type === 'CHILD' && (
                  <QuickAddSelect 
                    isAddingRelation={isAddingRelation}
                    showQuickCreate={showQuickCreate}
                    setShowQuickCreate={setShowQuickCreate}
                    selectedTargetId={selectedTargetId}
                    setSelectedTargetId={setSelectedTargetId}
                    otherPeople={otherPeople}
                    quickCreate={quickCreate}
                    setQuickCreate={setQuickCreate}
                    relDetails={relDetails}
                    setRelDetails={setRelDetails}
                    handleQuickAddRelation={handleQuickAddRelation}
                    setIsAddingRelation={setIsAddingRelation}
                    editingRelId={editingRelId}
                  />
                )}
              </section>
            </div>
          </div>
        )}

        {/* TIMELINE TAB */}
        {activeTab === 'timeline' && (
          <div className="max-w-3xl mx-auto animate-in fade-in duration-500">
            <div className="relative border-l-2 border-black/5 ml-4 py-4 space-y-16">
              
              {(() => {
                const timelineEvents = [
                  // 1. Explicit Life Events
                  ...(person.lifeEvents || []).map(le => ({
                    id: le.id,
                    date: le.date,
                    type: le.eventType,
                    location: le.location,
                    description: le.description,
                    mediaUrl: le.mediaUrl
                  })),
                  // 2. Marriage Events
                  ...spouses.filter(s => s.rel.startDate).map(s => ({
                    id: `marr_${s.rel.id}`,
                    date: s.rel.startDate,
                    type: 'Marriage',
                    location: s.rel.location,
                    description: `United in marriage with ${s.person.firstName} ${s.person.lastName}.`,
                    mediaUrl: s.rel.mediaUrl
                  })),
                  // 3. Birth (if not in lifeEvents)
                  ...(person.birthDate ? [{
                    id: 'birth_primary',
                    date: person.birthDate,
                    type: 'Birth',
                    location: person.birthPlace,
                    description: `Born on this day.`,
                    mediaUrl: null
                  }] : []),
                  // 4. Death (if not in lifeEvents)
                  ...(person.deathDate ? [{
                    id: 'death_primary',
                    date: person.deathDate,
                    type: 'Death',
                    location: person.deathPlace,
                    description: person.causeOfDeath ? `Departed this life. Cause: ${person.causeOfDeath}` : `Departed this life.`,
                    mediaUrl: null
                  }] : []),
                  // 5. Birth of Children
                  ...children.filter(c => c.person.birthDate).map(c => ({
                    id: `child_birth_${c.person.id}`,
                    date: c.person.birthDate,
                    type: 'Birth of Child',
                    location: c.person.birthPlace,
                    description: `Welcomed ${c.person.firstName} ${c.person.lastName} into the family.`,
                    mediaUrl: c.person.profileImage
                  }))
                ].sort((a, b) => (a.date || '').localeCompare(b.date || ''));

                if (timelineEvents.length > 0) {
                  return timelineEvents.map((event) => (
                    <div key={event.id} className="relative pl-16 group text-black">
                      <div className="absolute left-[-10px] top-1.5 w-4 h-4 bg-black rounded-full border-2 border-white shadow-sm group-hover:scale-125 transition-transform"></div>
                      <div className="space-y-1 text-black">
                        <span className="text-[10px] font-black tracking-widest text-amber-800 uppercase text-black">
                          {event.date ? new Date(event.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Unknown Date'}
                        </span>
                        <h3 className="text-3xl font-serif font-black text-black leading-tight uppercase tracking-tighter text-black">{event.type}</h3>
                        {event.location && <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-black">{event.location}</p>}
                        {event.description && <p className="text-gray-600 font-serif leading-relaxed mt-4 text-lg text-black">{event.description}</p>}
                        {event.mediaUrl && (
                          <div className="mt-6 relative w-full max-w-sm aspect-video rounded-lg overflow-hidden border border-gray-200 shadow-sm text-black">
                            <Image src={event.mediaUrl} alt={event.type} fill className="object-cover text-black" />
                          </div>
                        )}
                      </div>
                    </div>
                  ));
                }

                return (
                  <div className="pl-16 space-y-16 text-black">
                    <div className="relative text-black">
                      <div className="space-y-1 text-black">
                        <span className="text-[10px] font-black tracking-widest text-amber-800 uppercase text-black">{birthYear || '????'}</span>
                        <h3 className="text-3xl font-serif font-black text-black leading-tight uppercase tracking-tighter text-black">Birth</h3>
                        {person.birthPlace && <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-black">{person.birthPlace}</p>}
                      </div>
                    </div>
                    {person.deathDate && (
                      <div className="relative text-black">
                        <div className="space-y-1 text-black">
                          <span className="text-[10px] font-black tracking-widest text-amber-800 uppercase text-black">{deathYear}</span>
                          <h3 className="text-3xl font-serif font-black text-black leading-tight uppercase tracking-tighter text-black">Death</h3>
                          {person.deathPlace && <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-black">{person.deathPlace}</p>}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* GALLERY TAB */}
        {activeTab === 'gallery' && (
          <div className="animate-in fade-in duration-500 text-black">
            <div className="flex items-center justify-between mb-10 border-b-2 border-black pb-4 text-black">
              <h2 className="text-xs font-black uppercase tracking-[0.2em] text-black">Visual Evidence</h2>
              <button 
                onClick={() => setIsAddingPhoto(!isAddingPhoto)}
                className="px-6 py-2 bg-black text-white text-[10px] font-black uppercase tracking-widest hover:bg-gray-800 transition-colors"
              >
                {isAddingPhoto ? 'Cancel' : 'Upload Image'}
              </button>
            </div>

            {isAddingPhoto && (
              <form onSubmit={(e) => e.preventDefault()} className="mb-12 bg-gray-50 p-8 border border-black/5 animate-in slide-in-from-top-4 duration-300 text-black">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8 text-black">
                  <div className="space-y-6 text-black">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Select File</label>
                      <input type="file" ref={fileInputRef} accept="image/*" required onChange={handleFileChange} className="w-full text-xs px-4 py-3 border border-gray-200 bg-white outline-none text-black" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Description</label>
                      <input type="text" value={newPhotoCaption} onChange={e => setNewPhotoCaption(e.target.value)} placeholder="Moment details..." className="w-full text-xs px-4 py-3 border border-gray-200 bg-white outline-none text-black" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Attach to Timeline Event</label>
                      <select 
                        value={selectedTimelineEventId} 
                        onChange={e => setSelectedTimelineEventId(e.target.value)}
                        className="w-full text-xs px-4 py-3 border border-gray-200 bg-white outline-none text-black"
                      >
                        <option value="">None (Gallery Only)</option>
                        {/* 1. Explicit life events */}
                        {(person.lifeEvents || []).map(le => (
                          <option key={le.id} value={le.id}>
                            {le.date ? new Date(le.date).getFullYear() : '???'} - {le.eventType}
                          </option>
                        ))}
                        {/* 2. Marriage events */}
                        {spouses.filter(s => s.rel.startDate).map(s => (
                          <option key={`marr_${s.rel.id}`} value={`marr_${s.rel.id}`}>
                            {new Date(s.rel.startDate!).getFullYear()} - Marriage ({s.person.firstName})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="bg-white p-6 border border-gray-200 text-black">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Tag People in Photo</label>
                    <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-2 no-scrollbar text-black">
                      {otherPeople.map(p => (
                        <label key={p.id} className="flex items-center gap-3 cursor-pointer group text-black">
                          <input 
                            type="checkbox" 
                            checked={taggedPersonIds.includes(p.id)}
                            onChange={(e) => {
                              if (e.target.checked) setTaggedPersonIds([...taggedPersonIds, p.id]);
                              else setTaggedPersonIds(taggedPersonIds.filter(tid => tid !== p.id));
                            }}
                            className="w-4 h-4 border-gray-300 rounded-none checked:bg-black focus:ring-black text-black"
                          />
                          <span className="text-xs font-bold uppercase tracking-tight text-gray-600 group-hover:text-black transition-colors text-black">
                            {p.firstName} {p.lastName}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </form>
            )}

            <PhotoGallery photos={person.photos} />
          </div>
        )}

        {/* RESEARCH TAB */}
        {activeTab === 'research' && (
          <div className="animate-in fade-in duration-500 space-y-12 max-w-4xl mx-auto text-black">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 text-black">
              <section className="space-y-8 text-black">
                <div>
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-amber-800 border-b border-amber-100 pb-2 mb-4 text-center text-black">Unconfirmed Facts</h3>
                  <p className="font-serif text-gray-700 italic leading-loose text-center bg-amber-50/20 p-6 text-black">
                    {person.unconfirmedFacts || "No unconfirmed data currently held."}
                  </p>
                </div>
                <div>
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 border-b border-gray-100 pb-2 mb-4 text-center text-black">Family Rumours</h3>
                  <p className="font-serif text-gray-700 italic leading-loose text-center p-6 text-black">
                    {person.rumours || "No oral traditions or rumours noted."}
                  </p>
                </div>
              </section>

              <section className="bg-gray-50 p-8 border border-gray-100 space-y-8 text-black">
                <div>
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-red-800 mb-3 uppercase text-black">Conflicting Records</h3>
                  <p className="text-sm text-gray-600 leading-relaxed text-black">{person.conflictingRecords || "Records remain consistent."}</p>
                </div>
                <div>
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-900 mb-3 uppercase text-black">Research Questions</h3>
                  <p className="text-sm text-gray-600 leading-relaxed font-bold text-black">{person.questions || "No active investigations."}</p>
                </div>
                <div>
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 uppercase text-black">General Notes</h3>
                  <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap text-black">{person.generalNotes || "No supplementary notes."}</p>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
