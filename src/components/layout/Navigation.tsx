'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';

export function Navigation() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');

  // Update input when URL changes
  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearchQuery(q);
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearchQuery('');
    }
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchQuery) {
      params.set('q', searchQuery);
    } else {
      params.delete('q');
    }
    
    router.push(`/?${params.toString()}`);
  };

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-4">
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <span className="text-2xl font-serif font-bold text-amber-800">Heritage</span>
            <span className="text-gray-400">|</span>
            <span className="text-sm font-medium text-gray-500 uppercase tracking-widest hidden sm:inline">Archive</span>
          </Link>

          <form onSubmit={handleSearch} className="flex-grow max-w-md mx-4 relative hidden md:block">
            <input
              type="text"
              placeholder="Search registry..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-full py-1.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-amber-800/20 focus:border-amber-800/30 transition-all text-black"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </div>
          </form>

          <div className="flex items-center gap-4 sm:gap-6 flex-shrink-0">
            <Link href="/" className="text-sm font-medium text-gray-600 hover:text-amber-700 transition-colors hidden sm:inline">Home</Link>
            <Link href="/person/manage/new" className="px-4 py-2 bg-amber-800 text-white rounded-lg text-sm font-medium hover:bg-amber-900 transition-colors">Add Person</Link>
          </div>
        </div>
        
        {/* Mobile Search */}
        <div className="md:hidden pb-3">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              placeholder="Search registry..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-full py-1.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-amber-800/20 focus:border-amber-800/30 transition-all text-black"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            </div>
          </form>
        </div>
      </div>
    </nav>
  );
}
