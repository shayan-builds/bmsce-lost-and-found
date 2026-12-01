export type LocationGroup = 'Academic Blocks' | 'Departments' | 'Food' | 'Halls & Sports'

export interface CampusLocation {
  id: string
  name: string
  group: LocationGroup
  floors?: number
  parentBlock?: string
  floor?: number
}

export const CAMPUS_LOCATIONS: readonly CampusLocation[] = [
  { id: 'pja-block', name: 'PJA Block', group: 'Academic Blocks', floors: 7 },
  { id: 'pg-block', name: 'PG Block', group: 'Academic Blocks', floors: 6 },
  { id: 'mech-block', name: 'Mech Block', group: 'Academic Blocks', floors: 4 },
  { id: 'vidyarthi-khana', name: 'Vidyarthi Khana (Canteen)', group: 'Food' },
  { id: 'college-mess', name: 'College Mess', group: 'Food' },
  { id: 'auditorium-1', name: 'Auditorium 1 (PJA Block)', group: 'Halls & Sports', parentBlock: 'PJA Block', floor: 1 },
  { id: 'auditorium-2', name: 'Auditorium 2 (PJA Block)', group: 'Halls & Sports', parentBlock: 'PJA Block', floor: 1 },
  { id: 'indoor-stadium', name: 'Indoor Stadium', group: 'Halls & Sports' },
  { id: 'main-ground', name: 'Main Ground', group: 'Halls & Sports' },
  { id: 'cs-department', name: 'CS Department (PJA Block, 4th Floor)', group: 'Departments', parentBlock: 'PJA Block', floor: 4 },
  { id: 'ece-department', name: 'ECE Department (PJA Block, 3rd Floor)', group: 'Departments', parentBlock: 'PJA Block', floor: 3 },
  { id: 'aiml-department', name: 'AIML Department (PJA Block, 6th Floor)', group: 'Departments', parentBlock: 'PJA Block', floor: 6 },
  { id: 'eee-department', name: 'EEE Department (PG Block, 2nd Floor)', group: 'Departments', parentBlock: 'PG Block', floor: 2 },
]

export const CAMPUS_LOCATION_BY_ID: Readonly<Record<string, CampusLocation>> = Object.fromEntries(
  CAMPUS_LOCATIONS.map((location) => [location.id, location]),
)

export function getLocationLabel(locationId: string, floor?: number): string {
  const location = CAMPUS_LOCATION_BY_ID[locationId]
  if (!location) return 'Campus location'
  if (location.group === 'Academic Blocks' && floor) return `${location.name} · Floor ${floor}`
  return location.name
}
