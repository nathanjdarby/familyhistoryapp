export type Gender = 'M' | 'F' | 'O';
export type LifeStatus = 'LIVING' | 'DECEASED' | 'UNKNOWN';

export interface Photo {
  id: string;
  url: string;
  caption?: string;
  date?: string;
  person_id?: string;
  tags?: string[]; // Array of person IDs
}

export interface LifeEvent {
  id: string;
  personId: string;
  date?: string;
  location?: string;
  eventType: string;
  description?: string;
  source?: string;
  mediaUrl?: string;
}

export interface Source {
  id: string;
  personId: string;
  title: string;
  sourceType: string;
  date?: string;
  location?: string;
  fileUrl?: string;
  confidence: 'LOW' | 'MEDIUM' | 'HIGH';
  notes?: string;
}

export interface Person {
  id: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  birthDate?: string;
  deathDate?: string;
  bio?: string;
  profileImage?: string;
  photos: Photo[];
  updatedAt?: string;
  
  // Header & Identity
  nickname?: string;
  middleNames?: string;
  maidenName?: string;
  otherSurnames?: string;
  title?: string;
  pronouns?: string;
  shortSummary?: string;
  mainRole?: string;

  // Locations
  birthPlace?: string;
  deathPlace?: string;
  causeOfDeath?: string;
  burialDetails?: string;

  // Background
  nationality?: string;
  ethnicity?: string;
  religion?: string;
  occupation?: string;
  education?: string;
  languages?: string;

  // Life Status & Vital Records
  lifeStatus: LifeStatus;
  registrationDetails?: any; 
  baptismDetails?: any;
  adoptionStatus?: string;
  immigrationStatus?: string;
  citizenships?: string;

  // Story & Human Section
  personalityNotes?: string;
  hobbies?: string;
  favoriteSayings?: string;
  significantAchievements?: string;
  challenges?: string;
  historicalContext?: string;

  // Research Section
  generalNotes?: string;
  researchNotes?: string;
  unconfirmedFacts?: string;
  rumours?: string;
  conflictingRecords?: string;
  missingInformation?: string;
  questions?: string;

  // Relational data
  lifeEvents?: LifeEvent[];
  sources?: Source[];
}

export type RelationshipType = 'PARENT_CHILD' | 'SPOUSE';
export type RelationshipSubType = 
  | 'BIOLOGICAL' 
  | 'ADOPTIVE' 
  | 'STEP' 
  | 'FOSTER' 
  | 'FORMER_SPOUSE' 
  | 'PARTNER' 
  | 'ENGAGED'
  | 'OTHER';

export interface Relationship {
  id: string;
  type: RelationshipType;
  subType: RelationshipSubType;
  person1Id: string;
  person2Id: string;
  startDate?: string;
  endDate?: string;
  location?: string;
  notes?: string;
  mediaUrl?: string;
}

export interface FamilyData {
  persons: Person[];
  relationships: Relationship[];
}
