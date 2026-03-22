'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFamilyData } from '@/hooks/useFamilyData';
import { Person, Gender, LifeStatus } from '@/types';
import { convertToWebP } from '@/lib/image-utils';
import { uploadImage } from '@/lib/storage';
import { ImageCropper } from '@/components/ui/ImageCropper';

interface PageProps {
  params: Promise<{ id: string }>;
}

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-xs font-black uppercase tracking-[0.2em] text-gray-900 border-b border-black pb-2 mb-6 mt-12">{children}</h2>
);

const InputField = ({ 
  label, 
  name, 
  value, 
  onChange, 
  type = "text", 
  placeholder = "" 
}: { 
  label: string, 
  name: keyof Person, 
  value: string,
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void,
  type?: string, 
  placeholder?: string 
}) => (
  <div>
    <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full px-4 py-2 border border-gray-200 rounded-none focus:border-black outline-none transition-all text-sm text-black"
    />
  </div>
);

export default function ManagePersonPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { 
    getPerson, 
    addPerson, 
    updatePerson, 
    loading 
  } = useFamilyData();
  
  const isNew = id === 'new';

  const [formData, setFormData] = useState<Partial<Person>>({
    firstName: '',
    lastName: '',
    middleNames: '',
    nickname: '',
    maidenName: '',
    otherSurnames: '',
    title: '',
    gender: 'O',
    pronouns: '',
    birthDate: '',
    birthPlace: '',
    deathDate: '',
    deathPlace: '',
    causeOfDeath: '',
    burialDetails: '',
    lifeStatus: 'UNKNOWN',
    nationality: '',
    ethnicity: '',
    religion: '',
    occupation: '',
    education: '',
    languages: '',
    shortSummary: '',
    mainRole: '',
    bio: '',
    personalityNotes: '',
    hobbies: '',
    favoriteSayings: '',
    significantAchievements: '',
    challenges: '',
    historicalContext: '',
    generalNotes: '',
    researchNotes: '',
    unconfirmedFacts: '',
    rumours: '',
    conflictingRecords: '',
    missingInformation: '',
    questions: '',
    profileImage: '',
    photos: []
  });

  const [isUploading, setIsUploading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  
  // Cropping State
  const [cropperSrc, setCropperSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!isNew && !loading && !hasLoaded) {
      const person = getPerson(id);
      if (person) {
        setFormData(person);
        setHasLoaded(true);
      }
    }
  }, [id, isNew, loading, getPerson, hasLoaded]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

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
      const publicUrl = await uploadImage(croppedBlob, 'profiles');
      setFormData(prev => ({ ...prev, profileImage: publicUrl }));
    } catch (err: any) {
      alert(`Upload Error: ${err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isNew) {
      const newP = await addPerson(formData);
      if (newP) router.push(`/person/${newP.id}`);
    } else {
      await updatePerson({ ...formData, id } as Person);
      router.push(`/person/${id}`);
    }
  };

  if (loading) return <div className="p-20 text-center uppercase tracking-widest font-serif text-black">Accessing Records...</div>;

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      {cropperSrc && (
        <ImageCropper
          imageSrc={cropperSrc}
          aspect={9 / 16} // Matches card aspect ratio
          onCropComplete={onCropComplete}
          onCancel={() => setCropperSrc(null)}
        />
      )}

      <header className="mb-12">
        <h1 className="text-4xl font-serif font-black uppercase tracking-tighter text-black">
          {isNew ? 'Inscribe New Record' : `Amend ${formData.firstName}'s History`}
        </h1>
        <p className="text-gray-500 font-serif italic mt-2">Ensure all facts are as accurate as possible for the preservation of the lineage.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-0">
        <SectionTitle>Header & Core Identity</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <InputField label="First Name" name="firstName" value={formData.firstName || ''} onChange={handleChange} />
          <InputField label="Middle Name(s)" name="middleNames" value={formData.middleNames || ''} onChange={handleChange} />
          <InputField label="Surname" name="lastName" value={formData.lastName || ''} onChange={handleChange} />
          <InputField label="Nickname / Known As" name="nickname" value={formData.nickname || ''} onChange={handleChange} />
          <InputField label="Maiden Name" name="maidenName" value={formData.maidenName || ''} onChange={handleChange} />
          <InputField label="Other Surnames" name="otherSurnames" value={formData.otherSurnames || ''} onChange={handleChange} />
          <InputField label="Title" name="title" value={formData.title || ''} onChange={handleChange} />
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Gender</label>
            <select name="gender" value={formData.gender || 'O'} onChange={handleChange} className="w-full px-4 py-2 border border-gray-200 rounded-none bg-white text-sm outline-none focus:border-black text-black">
              <option value="M">Male</option>
              <option value="F">Female</option>
              <option value="O">Other / Not Specified</option>
            </select>
          </div>
          <InputField label="Pronouns" name="pronouns" value={formData.pronouns || ''} onChange={handleChange} />
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
          <InputField label="One-Line Summary" name="shortSummary" value={formData.shortSummary || ''} onChange={handleChange} placeholder="e.g. Born in Cardiff, later moved to London..." />
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Profile Portrait</label>
            <div className="flex gap-4 items-center">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="flex-grow text-xs file:mr-4 file:py-2 file:px-4 file:rounded-none file:border-2 file:border-black file:text-[10px] file:font-black file:uppercase file:bg-white file:text-black hover:file:bg-gray-100 cursor-pointer text-black"
              />
              {isUploading && <span className="text-[10px] text-black font-black animate-pulse">TRANSFERRING...</span>}
            </div>
          </div>
        </div>

        <SectionTitle>Vital Statistics & Status</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Life Status</label>
            <select name="lifeStatus" value={formData.lifeStatus || 'UNKNOWN'} onChange={handleChange} className="w-full px-4 py-2 border border-gray-200 rounded-none bg-white text-sm outline-none focus:border-black text-black">
              <option value="LIVING">Living</option>
              <option value="DECEASED">Deceased</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </div>
          <InputField label="Birth Date" name="birthDate" type="date" value={formData.birthDate || ''} onChange={handleChange} />
          <InputField label="Birth Place" name="birthPlace" value={formData.birthPlace || ''} onChange={handleChange} />
          <InputField label="Death Date" name="deathDate" type="date" value={formData.deathDate || ''} onChange={handleChange} />
          <InputField label="Death Place" name="deathPlace" value={formData.deathPlace || ''} onChange={handleChange} />
          <InputField label="Cause of Death" name="causeOfDeath" value={formData.causeOfDeath || ''} onChange={handleChange} />
          <InputField label="Burial / Cremation Details" name="burialDetails" value={formData.burialDetails || ''} onChange={handleChange} />
          <InputField label="Adoption Status" name="adoptionStatus" value={formData.adoptionStatus || ''} onChange={handleChange} />
          <InputField label="Main Family Role" name="mainRole" value={formData.mainRole || ''} onChange={handleChange} placeholder="e.g. Matriarch, Great Uncle..." />
        </div>

        <SectionTitle>Background & Journey</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-black">
          <InputField label="Nationality" name="nationality" value={formData.nationality || ''} onChange={handleChange} />
          <InputField label="Ethnicity / Culture" name="ethnicity" value={formData.ethnicity || ''} onChange={handleChange} />
          <InputField label="Religion" name="religion" value={formData.religion || ''} onChange={handleChange} />
          <InputField label="Languages Spoken" name="languages" value={formData.languages || ''} onChange={handleChange} />
          <InputField label="Primary Occupation" name="occupation" value={formData.occupation || ''} onChange={handleChange} />
          <InputField label="Education" name="education" value={formData.education || ''} onChange={handleChange} />
          <InputField label="Immigration Status" name="immigrationStatus" value={formData.immigrationStatus || ''} onChange={handleChange} />
          <InputField label="Citizenships" name="citizenships" value={formData.citizenships || ''} onChange={handleChange} />
        </div>

        <SectionTitle>Human Story & Character</SectionTitle>
        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Full Biography</label>
            <textarea name="bio" value={formData.bio || ''} onChange={handleChange} rows={10} className="w-full px-4 py-3 border border-gray-200 rounded-none font-serif text-lg leading-relaxed outline-none focus:border-black resize-none text-black" placeholder="Transcribe their life story here..."></textarea>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Personality Notes</label>
              <textarea name="personalityNotes" value={formData.personalityNotes || ''} onChange={handleChange} rows={4} className="w-full px-4 py-2 border border-gray-200 rounded-none text-sm outline-none focus:border-black text-black"></textarea>
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Hobbies & Interests</label>
              <textarea name="hobbies" value={formData.hobbies || ''} onChange={handleChange} rows={4} className="w-full px-4 py-2 border border-gray-200 rounded-none text-sm outline-none focus:border-black text-black"></textarea>
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Favorite Sayings</label>
              <textarea name="favoriteSayings" value={formData.favoriteSayings || ''} onChange={handleChange} rows={4} className="w-full px-4 py-2 border border-gray-200 rounded-none text-sm outline-none focus:border-black text-black"></textarea>
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Significant Achievements</label>
              <textarea name="significantAchievements" value={formData.significantAchievements || ''} onChange={handleChange} rows={4} className="w-full px-4 py-2 border border-gray-200 rounded-none text-sm outline-none focus:border-black text-black"></textarea>
            </div>
          </div>
        </div>

        <SectionTitle>Registry Research & Conflicting Data</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Unconfirmed Facts & Rumours</label>
            <textarea name="unconfirmedFacts" value={formData.unconfirmedFacts || ''} onChange={handleChange} rows={4} className="w-full px-4 py-2 border border-gray-200 rounded-none text-sm outline-none focus:border-black bg-amber-50/20 text-black"></textarea>
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Conflicting Records</label>
            <textarea name="conflictingRecords" value={formData.conflictingRecords || ''} onChange={handleChange} rows={4} className="w-full px-4 py-2 border border-gray-200 rounded-none text-sm outline-none focus:border-black bg-red-50/10 text-black"></textarea>
          </div>
          <div className="md:col-span-2">
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">General Registry Notes</label>
            <textarea name="generalNotes" value={formData.generalNotes || ''} onChange={handleChange} rows={4} className="w-full px-4 py-2 border border-gray-200 rounded-none text-sm outline-none focus:border-black bg-gray-50 text-black"></textarea>
          </div>
        </div>

        <div className="sticky bottom-8 py-8 flex justify-center">
          <div className="flex gap-4">
            <button type="button" onClick={() => router.back()} className="px-10 py-4 border-2 border-black text-xs font-black uppercase tracking-widest hover:bg-gray-100 transition-all text-black">Cancel</button>
            <button type="submit" disabled={isUploading} className="px-16 py-4 bg-black text-white text-xs font-black uppercase tracking-widest hover:bg-gray-800 shadow-2xl disabled:opacity-50">
              {isUploading ? 'Transferring Media...' : 'Commit to Archive'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
