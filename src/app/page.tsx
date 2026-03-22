'use client';

import { useFamilyData } from '@/hooks/useFamilyData';
import { PersonCard } from '@/components/ui/PersonCard';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useMemo } from 'react';

export default function Home() {
  const { data, loading, focusPersonId, setFocusPersonId, getRelationToFocus } = useFamilyData();
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q')?.toLowerCase() || '';

  const filteredPersons = useMemo(() => {
    if (!query) {
      return [...data.persons].sort((a, b) => a.firstName.localeCompare(b.firstName));
    }
    
    return data.persons.filter(person => {
      const fullName = `${person.firstName} ${person.lastName}`.toLowerCase();
      const middleNames = person.middleNames?.toLowerCase() || '';
      const nickname = person.nickname?.toLowerCase() || '';
      const maidenName = person.maidenName?.toLowerCase() || '';
      const otherSurnames = person.otherSurnames?.toLowerCase() || '';
      
      return fullName.includes(query) || 
             middleNames.includes(query) || 
             nickname.includes(query) || 
             maidenName.includes(query) || 
             otherSurnames.includes(query);
    }).sort((a, b) => a.firstName.localeCompare(b.firstName));
  }, [data.persons, query]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-pulse text-black font-serif text-xl italic tracking-widest uppercase">
          Accessing Registry...
        </div>
      </div>
    );
  }

  const recentlyUpdated = [...data.persons]
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, 5);

  const focusPerson = data.persons.find(p => p.id === focusPersonId);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 text-black">
      <header className="mb-16 text-center">
        <h1 className="text-5xl font-serif font-black text-black uppercase tracking-tighter mb-4">
          Family Archive
        </h1>
        <div className="h-1 w-24 bg-black mx-auto mb-6"></div>
        <p className="text-lg font-serif italic text-gray-500 max-w-2xl mx-auto">
          &ldquo;To be forgotten is to die twice.&rdquo;
        </p>
      </header>

      {/* Focus Person Control */}
      {!query && (
        <div className="mb-12 flex justify-center">
          {focusPerson ? (
            <div className="bg-black text-white px-6 py-3 flex items-center gap-6 shadow-2xl animate-in zoom-in-95 duration-300">
              <div className="flex flex-col">
                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-gray-400">Viewing relations to</span>
                <span className="text-sm font-serif font-bold uppercase tracking-tight">{focusPerson.firstName} {focusPerson.lastName}</span>
              </div>
              <button 
                onClick={() => setFocusPersonId(null)}
                className="text-[10px] font-black uppercase tracking-widest border border-white/20 px-3 py-1 hover:bg-white hover:text-black transition-all"
              >
                Reset
              </button>
            </div>
          ) : (
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 italic">
              Select a person to view family relationships
            </p>
          )}
        </div>
      )}

      {/* Recently Updated - Only show when NOT searching */}
      {!query && recentlyUpdated.length > 0 && (
        <section className="mb-20 max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6 border-b border-black/10 pb-2">
            <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-black">
              Recently Updated
            </h2>
          </div>
          <div className="divide-y divide-gray-100">
            {recentlyUpdated.map((person) => {
              const relation = getRelationToFocus(person.id);
              return (
                <Link 
                  key={`recent-${person.id}`} 
                  href={`/person/${person.id}`}
                  className="flex items-center justify-between py-3 group hover:px-2 transition-all"
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-serif font-bold text-black uppercase group-hover:text-amber-800">
                      {person.firstName} {person.lastName}
                    </span>
                    {relation && (
                      <span className="text-[10px] font-black text-amber-800 uppercase tracking-tighter">
                        {relation}
                      </span>
                    )}
                  </div>
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest italic">
                    View Record &rarr;
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Main A-Z List - CARDS */}
      <section>
        <div className="flex items-center justify-between mb-8 border-b border-black/10 pb-4">
          <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-black">
            {query ? `Search Results for "${query}"` : 'The General Registry'}
          </h2>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest italic">
            {filteredPersons.length} {filteredPersons.length === 1 ? 'Record' : 'Records'} Found
          </span>
        </div>

        {filteredPersons.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 border border-gray-100">
            <p className="text-gray-500 font-serif italic mb-6 text-lg text-black">
              {query ? 'No records matching your search were found.' : 'The archive is currently empty.'}
            </p>
            {query ? (
              <button 
                onClick={() => router.push('/')}
                className="px-10 py-4 bg-black text-white text-[10px] font-black uppercase tracking-widest hover:bg-gray-800 transition-all"
              >
                Clear Search
              </button>
            ) : (
              <Link 
                href="/person/manage/new" 
                className="px-10 py-4 bg-black text-white text-[10px] font-black uppercase tracking-widest hover:bg-gray-800 transition-all"
              >
                Inscribe First Record
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {filteredPersons.map((person) => {
              const relation = getRelationToFocus(person.id);
              return (
                <div key={person.id} className="relative group">
                  <PersonCard person={person} />
                  {relation && (
                    <div className="absolute top-3 right-3 bg-black text-white px-2 py-1 text-[8px] font-black uppercase tracking-widest shadow-xl pointer-events-none">
                      {relation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
