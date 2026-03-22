import Link from 'next/link';

export function Navigation() {
  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-serif font-bold text-amber-800">Heritage</span>
            <span className="text-gray-400">|</span>
            <span className="text-sm font-medium text-gray-500 uppercase tracking-widest hidden sm:inline">Archive</span>
          </Link>
          <div className="flex items-center gap-6">
            <Link href="/" className="text-sm font-medium text-gray-600 hover:text-amber-700 transition-colors">Home</Link>
            <Link href="/person/manage/new" className="px-4 py-2 bg-amber-800 text-white rounded-lg text-sm font-medium hover:bg-amber-900 transition-colors">Add Person</Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
