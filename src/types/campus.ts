export interface Coordinate {
  lat: number;
  lng: number;
}

export interface BuildingEntrance {
  id: string;
  name: string;
  coords: Coordinate;
}

export interface Room {
  id: string;
  floorId: string;
  name: string;
  roomNumber: string;
  type: 'classroom' | 'laboratory' | 'office' | 'facility';
  bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  sectionId?: string;
  description?: string;

  // ─── NEW: room information feature ───
  /** Real photo of the room. Leave undefined when no real asset exists. */
  imageUrl?: string;
  /** Alt text / caption shown under the image or placeholder. */
  imageCaption?: string;
  /** Seating capacity, if known. */
  capacity?: number;
  /** e.g. ['Projector', 'Air-conditioned'] — only add when verified. */
  facilities?: string[];
  /** Nearest landmark inside the building, e.g. 'Beside the east stairwell'. */
  landmark?: string;
}

export interface Floor {
  id: string;
  buildingId: string;
  label: string;
  order: number;
  rooms: Room[];
}

export interface Building {
  id: string;
  name: string;
  shortName: string;
  buildingNumber?: string;
  category: 'academic' | 'administrative' | 'sports' | 'amenity';
  description: string;
  floorsCount: number;
  center: Coordinate;
  polygon: Coordinate[];
  entrance: BuildingEntrance;
  floors: Floor[];
  isHighlightedExample?: boolean;
}

export interface Section {
  id: string;
  name: string;
  gradeLevel: number;
  roomId: string;
  buildingId: string;
  floorId: string;
  adviser?: string;
  schoolYear: string;
}

export interface SearchableItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'section' | 'office' | 'room' | 'facility' | 'student';
  buildingId: string;
  floorId?: string;
  roomId?: string;
  sectionId?: string;
}

export interface CampusGate {
  id: string;
  name: string;
  gateNumber: number;
  coords: Coordinate;
  isMainGate?: boolean;
  notes?: string;
}

export interface WalkingStep {
  id: string;
  instruction: string;
  landmark?: string;
  distanceMeters?: number;
}

export interface CustomWalkingRoute {
  id: string; // e.g. "exit-gate-1_to_building-14" or "route_1710000000"
  fromGateId?: string;
  toBuildingId?: string;
  fromName?: string;
  toName?: string;
  name: string;
  waypoints: Coordinate[];
  steps: WalkingStep[];
}

export type MapViewMode = 'satellite' | 'blueprint' | 'streets';

/** Which step of the Building → Floor → Room flow is showing. */
export type NavView = 'map' | 'floors' | 'rooms' | 'room-detail';

/** Everything the room detail panel needs, resolved in one place. */
export interface RoomDetail {
  room: Room;
  floor: Floor;
  building: Building;
  section: Section | null;
  imageUrl: string | null;
}
