import { Person, Relationship } from '../types';

interface AncestorMap {
  [id: string]: number; // id -> distance (generations)
}

/**
 * Top-level function to calculate ANY relationship including Spouses and In-Laws.
 * This is non-recursive to prevent stack overflows.
 */
export function calculateRelationship(
  targetId: string,
  focusId: string,
  persons: Person[],
  relationships: Relationship[]
): string {
  if (targetId === focusId) return 'Main Member';

  // 1. Check for Spouse First
  const isDirectSpouse = relationships.some(r => 
    r.type === 'SPOUSE' && 
    ((r.person1Id === focusId && r.person2Id === targetId) || 
     (r.person1Id === targetId && r.person2Id === focusId))
  );
  if (isDirectSpouse) return 'Partner / Spouse';

  // 2. Get Biological/Step Relation
  const baseRel = calculateKinship(targetId, focusId, relationships, persons);
  if (baseRel !== 'Relation Unknown') return baseRel;

  // 3. Check for In-Laws (Focus's Spouse's family)
  const focusSpouses = relationships
    .filter(r => r.type === 'SPOUSE' && (r.person1Id === focusId || r.person2Id === focusId))
    .map(r => r.person1Id === focusId ? r.person2Id : r.person1Id);

  for (const spouseId of focusSpouses) {
    const relToSpouse = calculateKinship(targetId, spouseId, relationships, persons);
    if (relToSpouse !== 'Relation Unknown') {
      return getInLawLabel(relToSpouse);
    }
  }

  // 4. Check for Out-Laws (Focus's family's spouse)
  const targetSpouses = relationships
    .filter(r => r.type === 'SPOUSE' && (r.person1Id === targetId || r.person2Id === targetId))
    .map(r => r.person1Id === targetId ? r.person2Id : r.person1Id);

  for (const tSpouseId of targetSpouses) {
    const focusToTargetSpouse = calculateKinship(tSpouseId, focusId, relationships, persons);
    if (focusToTargetSpouse === 'Sibling') return 'Sibling-in-Law';
    if (focusToTargetSpouse === 'Child') return 'Child-in-Law';
  }

  return 'Relation Unknown';
}

/**
 * Calculates core biological and step relationships.
 */
function calculateKinship(
  targetId: string,
  focusId: string,
  relationships: Relationship[],
  persons: Person[]
): string {
  if (targetId === focusId) return 'Main Member';

  const targetAncestors = getAncestors(targetId, relationships);
  const focusAncestors = getAncestors(focusId, relationships);

  // Direct lineage
  if (focusAncestors[targetId] !== undefined) {
    return getDirectAncestorLabel(focusAncestors[targetId]);
  }
  if (targetAncestors[focusId] !== undefined) {
    return getDirectDescendantLabel(targetAncestors[focusId]);
  }

  // Collateral (shared ancestor)
  let commonAncestorId: string | null = null;
  let minCombinedDist = Infinity;

  for (const id in focusAncestors) {
    if (targetAncestors[id] !== undefined) {
      const combined = focusAncestors[id] + targetAncestors[id];
      if (combined < minCombinedDist) {
        minCombinedDist = combined;
        commonAncestorId = id;
      }
    }
  }

  if (commonAncestorId) {
    return getCollateralLabel(focusAncestors[commonAncestorId], targetAncestors[commonAncestorId]);
  }

  // Step Sibling
  if (checkStepSibling(targetId, focusId, relationships)) return 'Step Sibling';

  return 'Relation Unknown';
}

function getAncestors(startId: string, relationships: Relationship[]): AncestorMap {
  const ancestors: AncestorMap = {};
  const queue: { id: string; dist: number }[] = [{ id: startId, dist: 0 }];

  while (queue.length > 0) {
    const { id, dist } = queue.shift()!;
    const parents = relationships
      .filter(r => r.type === 'PARENT_CHILD' && r.person2Id === id)
      .map(r => r.person1Id);

    parents.forEach(pId => {
      if (ancestors[pId] === undefined || ancestors[pId] > dist + 1) {
        ancestors[pId] = dist + 1;
        queue.push({ id: pId, dist: dist + 1 });
      }
    });
  }
  return ancestors;
}

function getDirectAncestorLabel(dist: number): string {
  if (dist === 1) return 'Parent';
  if (dist === 2) return 'Grandparent';
  let label = 'Grandparent';
  for (let i = 0; i < dist - 2; i++) label = 'Great ' + label;
  return label;
}

function getDirectDescendantLabel(dist: number): string {
  if (dist === 1) return 'Child';
  if (dist === 2) return 'Grandchild';
  let label = 'Grandchild';
  for (let i = 0; i < dist - 2; i++) label = 'Great ' + label;
  return label;
}

function getCollateralLabel(dFocus: number, dTarget: number): string {
  if (dFocus === 1 && dTarget === 1) return 'Sibling';
  if (dFocus === 1) {
    if (dTarget === 2) return 'Niece / Nephew';
    let label = 'Niece / Nephew';
    for (let i = 0; i < dTarget - 2; i++) label = 'Great ' + label;
    return label;
  }
  if (dTarget === 1) {
    if (dFocus === 2) return 'Aunt / Uncle';
    let label = 'Aunt / Uncle';
    for (let i = 0; i < dFocus - 2; i++) label = 'Great ' + label;
    return label;
  }
  const degree = Math.min(dFocus, dTarget) - 1;
  const removal = Math.abs(dFocus - dTarget);
  let label = getOrdinal(degree) + ' Cousin';
  if (removal > 0) label += ` ${removal}x removed`;
  return label;
}

function getOrdinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function getInLawLabel(baseRel: string): string {
  if (baseRel === 'Parent') return 'Parent-in-Law';
  if (baseRel === 'Sibling') return 'Sibling-in-Law';
  if (baseRel === 'Child') return 'Child-in-Law';
  return `Spouse's ${baseRel}`;
}

function checkStepSibling(targetId: string, focusId: string, relationships: Relationship[]): boolean {
  const focusParents = relationships.filter(r => r.type === 'PARENT_CHILD' && r.person2Id === focusId).map(r => r.person1Id);
  const targetParents = relationships.filter(r => r.type === 'PARENT_CHILD' && r.person2Id === targetId).map(r => r.person1Id);
  if (focusParents.some(p => targetParents.includes(p))) return false;
  for (const fp of focusParents) {
    for (const tp of targetParents) {
      const married = relationships.some(r => r.type === 'SPOUSE' && ((r.person1Id === fp && r.person2Id === tp) || (r.person1Id === tp && r.person2Id === fp)));
      if (married) return true;
    }
  }
  return false;
}
