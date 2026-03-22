import Link from 'next/link';
import Image from 'next/image';
import { Person } from '../../types';

interface PersonCardProps {
  person: Person;
}

export function PersonCard({ person }: PersonCardProps) {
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
  const years = person.birthDate 
    ? `${new Date(person.birthDate).getFullYear()} - ${person.deathDate ? new Date(person.deathDate).getFullYear() : 'Present'}`
    : 'Unknown years';

  return (
    <Link href={`/person/${person.id}`} className="group block bg-white rounded-xl shadow-sm hover:shadow-md transition-all overflow-hidden border border-gray-100">
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-gray-50">
        {person.profileImage ? (
          <Image 
            src={person.profileImage} 
            alt={`${person.firstName} ${person.lastName}`}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400">
            No Image
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start gap-2">
          <h3 className="text-lg font-serif font-semibold text-gray-900 group-hover:text-amber-700 transition-colors truncate">
            {person.firstName} {person.lastName}
          </h3>
          {age !== null && (
            <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded">
              Age {age}
            </span>
          )}
        </div>
        <p className="text-sm text-gray-500 mt-1">{years}</p>
      </div>
    </Link>
  );
}
