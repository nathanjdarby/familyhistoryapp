'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  Person, 
  Relationship, 
  Photo, 
  RelationshipType, 
  RelationshipSubType,
  Gender, 
  LifeStatus,
  LifeEvent,
  Source
} from '../types';
import { supabase } from '../lib/supabase';
import { calculateRelationship } from '../lib/kinship';

const FOCUS_STORAGE_KEY = 'family_focus_person_id';

export function useFamilyData() {
  const [data, setData] = useState<{ persons: Person[], relationships: Relationship[] }>({
    persons: [],
    relationships: []
  });
  const [loading, setLoading] = useState(true);
  const [focusPersonId, setFocusPersonIdState] = useState<string | null>(null);

  useEffect(() => {
    const savedFocusId = localStorage.getItem(FOCUS_STORAGE_KEY);
    if (savedFocusId) setFocusPersonIdState(savedFocusId);
  }, []);

  const setFocusPersonId = useCallback((id: string | null) => {
    setFocusPersonIdState(id);
    if (id) localStorage.setItem(FOCUS_STORAGE_KEY, id);
    else localStorage.removeItem(FOCUS_STORAGE_KEY);
  }, []);

  const getRelationToFocus = useCallback((targetId: string) => {
    if (!focusPersonId) return null;
    return calculateRelationship(targetId, focusPersonId, data.persons, data.relationships);
  }, [focusPersonId, data.persons, data.relationships]);

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const { data: personsData, error: personsError } = await supabase
        .from('persons')
        .select(`
          *,
          photos (*),
          life_events (*),
          sources (*)
        `);

      if (personsError) throw personsError;

      const { data: relsData, error: relsError } = await supabase
        .from('relationships')
        .select('*');

      if (relsError) throw relsError;

      // Fetch all tags
      const { data: tagsData, error: tagsError } = await supabase
        .from('photo_tags')
        .select('*');
      
      if (tagsError) throw tagsError;

      // Create a map of photo_id -> person_id[]
      const photoTagsMap: Record<string, string[]> = {};
      (tagsData || []).forEach(tag => {
        if (!photoTagsMap[tag.photo_id]) photoTagsMap[tag.photo_id] = [];
        photoTagsMap[tag.photo_id].push(tag.person_id);
      });

      // Map snake_case from DB to camelCase in app
      const mappedPersons: Person[] = (personsData || []).map((p: any) => {
        // Collect all photos: owned + tagged
        const ownedPhotos = (p.photos || []).map((ph: any) => ({
          id: ph.id,
          url: ph.url,
          caption: ph.caption,
          date: ph.date,
          tags: photoTagsMap[ph.id] || []
        }));

        return {
          id: p.id,
          firstName: p.first_name,
          lastName: p.last_name,
          gender: p.gender as Gender,
          birthDate: p.birth_date,
          deathDate: p.death_date,
          bio: p.bio,
          profileImage: p.profile_image,
          photos: ownedPhotos,
          updatedAt: p.created_at, // Using created_at since it's most reliable for sorting
          nickname: p.nickname,
          middleNames: p.middle_names,
          maidenName: p.maiden_name,
          otherSurnames: p.other_surnames,
          title: p.title,
          pronouns: p.pronouns,
          shortSummary: p.short_summary,
          mainRole: p.main_role,
          birthPlace: p.birth_place,
          deathPlace: p.death_place,
          causeOfDeath: p.cause_of_death,
          burialDetails: p.burial_details,
          nationality: p.nationality,
          ethnicity: p.ethnicity,
          religion: p.religion,
          occupation: p.occupation,
          education: p.education,
          languages: p.languages,
          lifeStatus: p.life_status as LifeStatus,
          registrationDetails: p.registration_details,
          baptismDetails: p.baptism_details,
          adoptionStatus: p.adoption_status,
          immigrationStatus: p.immigration_status,
          citizenships: p.citizenships,
          personalityNotes: p.personality_notes,
          hobbies: p.hobbies,
          favoriteSayings: p.favorite_sayings,
          significantAchievements: p.significant_achievements,
          challenges: p.challenges,
          historicalContext: p.historical_context,
          generalNotes: p.general_notes,
          researchNotes: p.research_notes,
          unconfirmedFacts: p.unconfirmed_facts,
          rumours: p.rumours,
          conflictingRecords: p.conflicting_records,
          missingInformation: p.missing_information,
          questions: p.questions,
          lifeEvents: (p.life_events || []).map((le: any) => ({
            id: le.id,
            personId: le.person_id,
            date: le.date,
            location: le.location,
            eventType: le.event_type,
            description: le.description,
            source: le.source,
            mediaUrl: le.media_url
          })),
          sources: (p.sources || []).map((s: any) => ({
            id: s.id,
            personId: s.person_id,
            title: s.title,
            sourceType: s.source_type,
            date: s.date,
            location: s.location,
            fileUrl: s.file_url,
            confidence: s.confidence,
            notes: s.notes
          }))
        };
      });

      // Now add tagged photos to each person's photos array
      // Find all photos that a person is tagged in but doesn't own
      mappedPersons.forEach(person => {
        Object.entries(photoTagsMap).forEach(([photoId, taggedPersonIds]) => {
          if (taggedPersonIds.includes(person.id)) {
            // Check if they already have it (as owner)
            const alreadyHas = person.photos.some(ph => ph.id === photoId);
            if (!alreadyHas) {
              // Find the photo from the owner
              const owner = mappedPersons.find(p => p.photos.some(ph => ph.id === photoId));
              const photoObj = owner?.photos.find(ph => ph.id === photoId);
              if (photoObj) {
                person.photos.push(photoObj);
              }
            }
          }
        });
      });

      const mappedRels: Relationship[] = (relsData || []).map((r: any) => ({
        id: r.id,
        type: r.type as RelationshipType,
        subType: r.sub_type as RelationshipSubType,
        person1Id: r.person1_id,
        person2Id: r.person2_id,
        startDate: r.start_date,
        endDate: r.end_date,
        location: r.location,
        notes: r.notes,
        mediaUrl: r.media_url
      }));

      setData({ persons: mappedPersons, relationships: mappedRels });
    } catch (err: any) {
      console.error('Sync Error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const getPerson = useCallback((id: string) => 
    data.persons.find(p => p.id === id), 
  [data.persons]);

  const getRelationships = useCallback((personId: string) => {
    return data.relationships.filter(
      r => r.person1Id === personId || r.person2Id === personId
    );
  }, [data.relationships]);

  const getParents = useCallback((personId: string) => {
    return data.relationships
      .filter(r => r.type === 'PARENT_CHILD' && r.person2Id === personId)
      .map(r => ({ person: getPerson(r.person1Id), rel: r }))
      .filter((p): p is { person: Person, rel: Relationship } => !!p.person);
  }, [data.relationships, getPerson]);

  const getChildren = useCallback((personId: string) => {
    return data.relationships
      .filter(r => r.type === 'PARENT_CHILD' && r.person1Id === personId)
      .map(r => ({ person: getPerson(r.person2Id), rel: r }))
      .filter((p): p is { person: Person, rel: Relationship } => !!p.person);
  }, [data.relationships, getPerson]);

  const getSpouses = useCallback((personId: string) => {
    return data.relationships
      .filter(r => r.type === 'SPOUSE' && (r.person1Id === personId || r.person2Id === personId))
      .map(r => {
        const spouseId = r.person1Id === personId ? r.person2Id : r.person1Id;
        return { person: getPerson(spouseId), rel: r };
      })
      .filter((p): p is { person: Person, rel: Relationship } => !!p.person);
  }, [data.relationships, getPerson]);

  const getSiblings = useCallback((personId: string) => {
    // 1. Get Biological/Adoptive Parents
    const parentIds = data.relationships
      .filter(r => r.type === 'PARENT_CHILD' && r.person2Id === personId)
      .map(r => r.person1Id);

    if (parentIds.length === 0) return [];

    const siblingMap = new Map<string, { person: Person, type: string, sharedParentCount: number }>();
    
    // 2. Find Full/Half Siblings (Shared parents)
    data.relationships.forEach(r => {
      if (r.type === 'PARENT_CHILD' && parentIds.includes(r.person1Id) && r.person2Id !== personId) {
        const existing = siblingMap.get(r.person2Id);
        if (existing) {
          existing.sharedParentCount += 1;
        } else {
          const person = getPerson(r.person2Id);
          if (person) {
            siblingMap.set(r.person2Id, { person, sharedParentCount: 1, type: 'Half Sibling' });
          }
        }
      }
    });

    // Determine if Full Sibling (shares ALL parents of focus person)
    siblingMap.forEach((val, sid) => {
      // A sibling is "Full" if they share ALL parents that the focus person has
      if (val.sharedParentCount === parentIds.length && parentIds.length > 0) {
        val.type = 'Full Sibling';
      }
    });

    return Array.from(siblingMap.values());
  }, [data.relationships, getPerson]);

  const addPerson = useCallback(async (person: Partial<Person>) => {
    const { data: insertedData, error } = await supabase.from('persons').insert({
      first_name: person.firstName,
      last_name: person.lastName,
      gender: person.gender || 'O',
      birth_date: person.birthDate || null,
      death_date: person.deathDate || null,
      bio: person.bio || null,
      profile_image: person.profileImage || null,
      nickname: person.nickname || null,
      middle_names: person.middleNames || null,
      maiden_name: person.maidenName || null,
      other_surnames: person.otherSurnames || null,
      title: person.title || null,
      pronouns: person.pronouns || null,
      short_summary: person.shortSummary || null,
      main_role: person.mainRole || null,
      birth_place: person.birthPlace || null,
      death_place: person.deathPlace || null,
      cause_of_death: person.causeOfDeath || null,
      burial_details: person.burialDetails || null,
      nationality: person.nationality || null,
      ethnicity: person.ethnicity || null,
      religion: person.religion || null,
      occupation: person.occupation || null,
      education: person.education || null,
      languages: person.languages || null,
      life_status: person.lifeStatus || 'UNKNOWN',
      adoption_status: person.adoptionStatus || null,
      immigration_status: person.immigrationStatus || null,
      citizenships: person.citizenships || null,
      personality_notes: person.personalityNotes || null,
      hobbies: person.hobbies || null,
      favorite_sayings: person.favoriteSayings || null,
      significant_achievements: person.significantAchievements || null,
      challenges: person.challenges || null,
      historical_context: person.historicalContext || null,
      general_notes: person.generalNotes || null,
      research_notes: person.researchNotes || null,
      unconfirmed_facts: person.unconfirmedFacts || null,
      rumours: person.rumours || null,
      conflicting_records: person.conflictingRecords || null,
      missing_information: person.missingInformation || null,
      questions: person.questions || null
    }).select().single();

    if (error) {
      console.error('Error adding person:', error);
      alert(`Database Error: ${error.message}`);
      return null;
    } else {
      await fetchAll(true);
      return insertedData;
    }
  }, [fetchAll]);

  const updatePerson = useCallback(async (person: Person) => {
    const { error } = await supabase.from('persons').update({
      first_name: person.firstName,
      last_name: person.lastName,
      gender: person.gender,
      birth_date: person.birthDate || null,
      death_date: person.deathDate || null,
      bio: person.bio || null,
      profile_image: person.profileImage || null,
      nickname: person.nickname || null,
      middle_names: person.middleNames || null,
      maiden_name: person.maidenName || null,
      other_surnames: person.otherSurnames || null,
      title: person.title || null,
      pronouns: person.pronouns || null,
      short_summary: person.shortSummary || null,
      main_role: person.mainRole || null,
      birth_place: person.birthPlace || null,
      death_place: person.deathPlace || null,
      cause_of_death: person.causeOfDeath || null,
      burial_details: person.burialDetails || null,
      nationality: person.nationality || null,
      ethnicity: person.ethnicity || null,
      religion: person.religion || null,
      occupation: person.occupation || null,
      education: person.education || null,
      languages: person.languages || null,
      life_status: person.lifeStatus || 'UNKNOWN',
      adoption_status: person.adoptionStatus || null,
      immigration_status: person.immigrationStatus || null,
      citizenships: person.citizenships || null,
      personality_notes: person.personalityNotes || null,
      hobbies: person.hobbies || null,
      favorite_sayings: person.favoriteSayings || null,
      significant_achievements: person.significantAchievements || null,
      challenges: person.challenges || null,
      historical_context: person.historicalContext || null,
      general_notes: person.generalNotes || null,
      research_notes: person.researchNotes || null,
      unconfirmed_facts: person.unconfirmedFacts || null,
      rumours: person.rumours || null,
      conflicting_records: person.conflictingRecords || null,
      missing_information: person.missingInformation || null,
      questions: person.questions || null
    }).eq('id', person.id);
    if (error) {
      console.error('Error updating person:', error);
      alert(`Database Error: ${error.message}`);
    } else await fetchAll(true);
  }, [fetchAll]);

  const addPhoto = useCallback(async (personId: string, photo: Partial<Photo>) => {
    const { data: insertedPhoto, error } = await supabase.from('photos').insert({
      person_id: personId,
      url: photo.url,
      caption: photo.caption || null,
      date: photo.date || null
    }).select().single();

    if (error) {
      console.error('Error adding photo:', error);
      return null;
    } else {
      // If tags were provided, add them
      if (photo.tags && photo.tags.length > 0) {
        const tagObjects = photo.tags.map(pId => ({
          photo_id: insertedPhoto.id,
          person_id: pId
        }));
        await supabase.from('photo_tags').insert(tagObjects);
      }
      await fetchAll(true);
      return insertedPhoto;
    }
  }, [fetchAll]);

  const removePhoto = useCallback(async (personId: string, photoId: string) => {
    const { error } = await supabase.from('photos').delete().eq('id', photoId);
    if (error) console.error('Error removing photo:', error);
    else await fetchAll(true);
  }, [fetchAll]);

  const updatePhoto = useCallback(async (photoId: string, updates: Partial<Photo>) => {
    const { error: photoError } = await supabase.from('photos').update({
      caption: updates.caption,
      date: updates.date
    }).eq('id', photoId);

    if (photoError) {
      console.error('Error updating photo:', photoError);
      return;
    }

    // Update tags if provided
    if (updates.tags) {
      // 1. Delete existing tags
      await supabase.from('photo_tags').delete().eq('photo_id', photoId);
      
      // 2. Insert new tags
      if (updates.tags.length > 0) {
        const tagObjects = updates.tags.map(pId => ({
          photo_id: photoId,
          person_id: pId
        }));
        await supabase.from('photo_tags').insert(tagObjects);
      }
    }

    await fetchAll(true);
  }, [fetchAll]);

  const addRelationship = useCallback(async (rel: Relationship | any) => {
    const { error } = await supabase.from('relationships').insert({
      type: rel.type,
      sub_type: rel.subType || 'OTHER',
      person1_id: rel.person1Id,
      person2_id: rel.person2Id,
      start_date: rel.startDate || null,
      end_date: rel.endDate || null,
      location: rel.location || null,
      notes: rel.notes || null,
      media_url: rel.mediaUrl || null
    });
    if (error) {
      console.error('Error adding relationship:', error);
      alert(`Database Error: ${error.message}`);
    } else await fetchAll(true);
  }, [fetchAll]);

  const removeRelationship = useCallback(async (relId: string) => {
    const { error } = await supabase.from('relationships').delete().eq('id', relId);
    if (error) console.error('Error removing relationship:', error);
    else await fetchAll(true);
  }, [fetchAll]);

  const updateRelationship = useCallback(async (rel: Partial<Relationship>) => {
    const { error } = await supabase.from('relationships').update({
      type: rel.type,
      sub_type: rel.subType,
      start_date: rel.startDate || null,
      end_date: rel.endDate || null,
      location: rel.location || null,
      notes: rel.notes || null,
      media_url: rel.mediaUrl || null
    }).eq('id', rel.id);
    
    if (error) {
      console.error('Error updating relationship:', error);
      alert(`Database Error: ${error.message}`);
    } else {
      await fetchAll(true);
    }
  }, [fetchAll]);

  const addLifeEvent = useCallback(async (event: Partial<LifeEvent>) => {
    const { error } = await supabase.from('life_events').insert({
      person_id: event.personId,
      date: event.date || null,
      location: event.location || null,
      event_type: event.eventType,
      description: event.description || null,
      source: event.source || null,
      media_url: event.mediaUrl || null
    });
    if (error) console.error('Error adding life event:', error);
    else await fetchAll(true);
  }, [fetchAll]);

  const updateLifeEvent = useCallback(async (event: Partial<LifeEvent>) => {
    const { error } = await supabase.from('life_events').update({
      date: event.date || null,
      location: event.location || null,
      event_type: event.eventType,
      description: event.description || null,
      source: event.source || null,
      media_url: event.mediaUrl || null
    }).eq('id', event.id);
    
    if (error) {
      console.error('Error updating life event:', error);
      alert(`Database Error: ${error.message}`);
    } else {
      await fetchAll(true);
    }
  }, [fetchAll]);

  const addSource = useCallback(async (source: Partial<Source>) => {
    const { error } = await supabase.from('sources').insert({
      person_id: source.personId,
      title: source.title,
      source_type: source.sourceType || null,
      date: source.date || null,
      location: source.location || null,
      file_url: source.fileUrl || null,
      confidence: source.confidence || 'MEDIUM',
      notes: source.notes || null
    });
    if (error) console.error('Error adding source:', error);
    else await fetchAll(true);
  }, [fetchAll]);

  return {
    data,
    loading,
    focusPersonId,
    setFocusPersonId,
    getRelationToFocus,
    getPerson,
    getRelationships,
    getParents,
    getChildren,
    getSpouses,
    getSiblings,
    addPerson,
    updatePerson,
    addPhoto,
    removePhoto,
    updatePhoto,
    addRelationship,
    removeRelationship,
    updateRelationship,
    addLifeEvent,
    updateLifeEvent,
    addSource,
    refresh: fetchAll
  };
}
