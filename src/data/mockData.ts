import { FamilyData } from '../types';

export const mockFamilyData: FamilyData = {
  persons: [
    {
      id: '1',
      firstName: 'John',
      lastName: 'Smith',
      gender: 'M',
      birthDate: '1945-05-12',
      bio: 'John was a dedicated school teacher for over 30 years and had a passion for woodworking and local history.',
      profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=400',
      photos: [
        { id: 'p1-1', url: 'https://images.unsplash.com/photo-1513344756488-b833472b2dd3?auto=format&fit=crop&q=80&w=600', caption: 'John at his workshop' },
        { id: 'p1-2', url: 'https://images.unsplash.com/photo-1453396450673-3fe83d2db2c4?auto=format&fit=crop&q=80&w=600', caption: 'Old family farmhouse' }
      ]
    },
    {
      id: '2',
      firstName: 'Mary',
      lastName: 'Smith (née Miller)',
      gender: 'F',
      birthDate: '1948-08-22',
      bio: 'Mary was a nurse and an avid gardener. She spent much of her free time painting landscapes of the countryside.',
      profileImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
      photos: [
        { id: 'p2-1', url: 'https://images.unsplash.com/photo-1466721594971-4190c6095034?auto=format&fit=crop&q=80&w=600', caption: 'Mary in her garden' }
      ]
    },
    {
      id: '3',
      firstName: 'David',
      lastName: 'Smith',
      gender: 'M',
      birthDate: '1975-02-14',
      bio: 'David followed his father\'s footsteps into education but transitioned into software engineering in the early 2000s.',
      profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
      photos: [
        { id: 'p3-1', url: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=600', caption: 'David\'s first computer' }
      ]
    },
    {
      id: '4',
      firstName: 'Sarah',
      lastName: 'Jones (née Smith)',
      gender: 'F',
      birthDate: '1978-11-30',
      bio: 'Sarah is an architect who loves modern design. She has two children and enjoys hiking on weekends.',
      profileImage: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=400',
      photos: [
        { id: 'p4-1', url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=600', caption: 'One of Sarah\'s designs' }
      ]
    }
  ],
  relationships: [
    { id: 'r1', type: 'SPOUSE', person1Id: '1', person2Id: '2' },
    { id: 'r2', type: 'PARENT_CHILD', person1Id: '1', person2Id: '3' },
    { id: 'r3', type: 'PARENT_CHILD', person1Id: '2', person2Id: '3' },
    { id: 'r4', type: 'PARENT_CHILD', person1Id: '1', person2Id: '4' },
    { id: 'r5', type: 'PARENT_CHILD', person1Id: '2', person2Id: '4' }
  ]
};
