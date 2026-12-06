import type { Building, CampusGate, Floor, Room, SearchableItem, Section } from '../types/campus';

// ═══════════════════════════════════════════════════════════════
// Floor-plan geometry helpers
// The FloorPlanModal SVG canvas is viewBox="0 0 1000 600" with a
// corridor band at y=270..330. Rooms must sit ABOVE (y<270) or
// BELOW (y>330) that band. These presets keep every room legible.
// ═══════════════════════════════════════════════════════════════
export const ROOM_SLOTS = {
  topLeft:    { x: 30,  y: 40,  width: 300, height: 220 },
  topMid:     { x: 350, y: 40,  width: 300, height: 220 },
  topRight:   { x: 670, y: 40,  width: 300, height: 220 },
  bottomLeft: { x: 30,  y: 345, width: 300, height: 215 },
  bottomMid:  { x: 350, y: 345, width: 300, height: 215 },
  bottomRight:{ x: 670, y: 345, width: 300, height: 215 },
  fullTop:    { x: 30,  y: 40,  width: 940, height: 220 },
  fullBottom: { x: 30,  y: 345, width: 940, height: 215 },
} as const;

// ═══════════════════════════════════════════════════════════════
// Real coordinates for Doña Carmen Denia National High School
// Toril District, Davao City, Philippines
// Calibrated from live satellite imagery & school reference map
// ═══════════════════════════════════════════════════════════════
export const CAMPUS_CENTER = { lat: 7.01195, lng: 125.4977 };
export const CAMPUS_ZOOM = 19;

export const CAMPUS_GATES: CampusGate[] = [
  {
    id: 'exit-gate-1',
    name: 'Exit Gate 1 (Main Road)',
    gateNumber: 1,
    coords: { lat: 7.012539, lng: 125.497694},
    isMainGate: true,
    notes: 'Primary visitor entrance on Main Road, north-west corner.',
  },
  {
    id: 'exit-gate-2',
    name: 'Exit Gate 2 (West Side)',
    gateNumber: 2,
    coords: { lat: 7.012073, lng: 125.497145},
    isMainGate: false,
    notes: 'West side pedestrian gate along Main Road near Bldg 9 & 10.',
  },
  {
    id: 'exit-gate-3',
    name: 'Exit Gate 3 (South Perimeter)',
    gateNumber: 3,
    coords: { lat: 7.011486, lng: 125.497931},
    isMainGate: false,
    notes: 'South perimeter gate behind Building 5.',
  },
  {
    id: 'exit-gate-4',
    name: 'Exit Gate 4 (North-East)',
    gateNumber: 4,
    coords: { lat: 7.012282, lng: 125.498021},
    isMainGate: false,
    notes: 'North-east gate near Gymnasium and Main Road.',
  },
  {
    id: 'exit-gate-5',
    name: 'Exit Gate 5 (East Side)',
    gateNumber: 5,
    coords: { lat: 7.011935, lng: 125.498362},
    isMainGate: false,
    notes: 'East perimeter gate near Function Room.',
  },
  {
    id: 'exit-gate-6',
    name: 'Exit Gate 6 (South-East)',
    gateNumber: 6,
    coords: { lat: 7.011828, lng: 125.498484},
    isMainGate: false,
    notes: 'South-east perimeter gate next to Building 3.',
  },
];

// ═══════════════════════════════════════════════════════════════
// BUILDINGS — Accurately traced rotated polygons on real roofs
// ═══════════════════════════════════════════════════════════════
export const BUILDINGS: Building[] = [
  // ── BUILDING 14 (Grade 8) — Primary Example Target ──
  {
    id: 'building-14',
    name: 'Building 14 (Grade 8)',
    shortName: 'Bldg 14',
    buildingNumber: '14',
    category: 'academic',
    description: 'Grade 8 Classrooms · Section Yakan · Central Campus',
    floorsCount: 4,
    isHighlightedExample: true,
    center: { lat: 7.012107, lng: 125.497712 },
    entrance: {
      id: 'ent-14',
      name: 'Building 14 North Corridor Entrance',
      coords: { lat: 7.012303, lng: 125.497552 },
    },
    polygon: [
      { lat: 7.012303, lng: 125.497552 },
      { lat: 7.012214, lng: 125.497481 },
      { lat: 7.011919, lng: 125.497872 },
      { lat: 7.011992, lng: 125.497942 },
    ],
    floors: [
      {
        id: 'b14-f1',
        buildingId: 'building-14',
        label: '1st Floor',
        order: 1,
        rooms: [
          {
            id: 'room-yakan',
            floorId: 'b14-f1',
            name: 'Yakan',
            roomNumber: 'Rm 101',
            type: 'classroom',
            sectionId: 'sec-yakan',
            description: 'Grade 8 homeroom. Target classroom used in the campus demo route.',
            landmark: 'First door on the left from the north corridor entrance.',
            bounds: ROOM_SLOTS.topLeft,
          },
          {
            id: 'b14-102',
            floorId: 'b14-f1',
            name: 'Grade 8 Section 2',
            roomNumber: 'Rm 102',
            type: 'classroom',
            description: 'Grade 8 classroom on the ground floor, middle bay.',
            landmark: 'Middle of the ground-floor corridor.',
            bounds: ROOM_SLOTS.topMid,
          },
        ],
      },
      {
        id: 'b14-f2',
        buildingId: 'building-14',
        label: '2nd Floor',
        order: 2,
        rooms: [
          {
            id: 'b14-201',
            floorId: 'b14-f2',
            name: 'Grade 8 Section 4',
            roomNumber: 'Rm 201',
            type: 'classroom',
            description: 'Grade 8 classroom on the 2nd floor.',
            landmark: 'Top of the east stairwell, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b14-f3',
        buildingId: 'building-14',
        label: '3rd Floor',
        order: 3,
        rooms: [
          {
            id: 'b14-301',
            floorId: 'b14-f3',
            name: 'Grade 8 Section 5',
            roomNumber: 'Rm 301',
            type: 'classroom',
            description: 'Grade 8 classroom on the 3rd floor.',
            landmark: 'Top of the 3rd-floor stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b14-f4',
        buildingId: 'building-14',
        label: '4th Floor',
        order: 4,
        rooms: [
          {
            id: 'b14-401',
            floorId: 'b14-f4',
            name: 'Grade 8 Section 6',
            roomNumber: 'Rm 401',
            type: 'classroom',
            description: 'Grade 8 classroom on the 4th floor.',
            landmark: 'Top of the 4th-floor stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
    ],
  },

  // ── GYMNASIUM (Covered court north of Bldg 14) ──
  {
    id: 'gymnasium',
    name: 'School Gymnasium',
    shortName: 'GYM',
    category: 'sports',
    description: 'Covered Court · Stage · Assembly Hall',
    floorsCount: 1,
    center: { lat: 7.012321, lng: 125.497765 },
    entrance: {
      id: 'ent-gym',
      name: 'Gymnasium South Entrance',
      coords: { lat: 7.012449, lng: 125.497725 },
    },
    polygon: [
      { lat: 7.012449, lng: 125.497725 },
      { lat: 7.012267, lng: 125.497946 },
      { lat: 7.012129, lng: 125.497827 },
      { lat: 7.012311, lng: 125.4976 },
      { lat: 7.012449, lng: 125.497727 },
    ],
    floors: [
      {
        id: 'gym-f1',
        buildingId: 'gymnasium',
        label: 'Ground Level',
        order: 1,
        rooms: [
          {
            id: 'gym-court',
            floorId: 'gym-f1',
            name: 'Main Court & Stage',
            roomNumber: 'Arena',
            type: 'facility',
            description: 'Covered court used for assemblies, PE classes and school programs.',
            landmark: 'Straight ahead from the south entrance.',
            bounds: ROOM_SLOTS.fullTop,
          },
          {
            id: 'gym-storage',
            floorId: 'gym-f1',
            name: 'Sports Equipment Room',
            roomNumber: 'GYM-02',
            type: 'facility',
            description: 'Storage for PE and sports equipment.',
            landmark: 'Left side of the stage.',
            bounds: ROOM_SLOTS.bottomLeft,
          },
          {
            id: 'gym-office',
            floorId: 'gym-f1',
            name: 'Gym Coordinator Office',
            roomNumber: 'GYM-03',
            type: 'office',
            description: 'Office of the gymnasium coordinator.',
            landmark: 'Right side of the stage.',
            bounds: ROOM_SLOTS.bottomRight,
          },
        ],
      },
    ],
  },

  // ── BUILDING 10 (North-West along Main Road) ──
  {
    id: 'building-10',
    name: 'Building 10',
    shortName: 'Bldg 10',
    buildingNumber: '10',
    category: 'academic',
    description: 'Academic Building along Main Road · North-West',
    floorsCount: 4,
    center: { lat: 7.012221, lng: 125.497373 },
    entrance: {
      id: 'ent-10',
      name: 'Building 10 East Entrance',
      coords: { lat: 7.012096, lng: 125.497212 },
    },
    polygon: [
      { lat: 7.012096, lng: 125.497212 },
      { lat: 7.012022, lng: 125.4973 },
      { lat: 7.012408, lng: 125.497617 },
      { lat: 7.012482, lng: 125.497526 },
      { lat: 7.012096, lng: 125.497211 },
    ],
    floors: [
      {
        id: 'b10-f1',
        buildingId: 'building-10',
        label: '1st Floor',
        order: 1,
        rooms: [
          {
            id: 'b10-101', floorId: 'b10-f1', name: 'Classroom 10-1', roomNumber: 'Rm 101',
            type: 'classroom',
            description: 'Ground-floor classroom facing Main Road.',
            landmark: 'First room from the east entrance.',
            bounds: ROOM_SLOTS.topLeft,
          },
          {
            id: 'b10-102', floorId: 'b10-f1', name: 'Classroom 10-2', roomNumber: 'Rm 102',
            type: 'classroom',
            description: 'Ground-floor classroom, middle bay.',
            landmark: 'Middle of the ground-floor corridor.',
            bounds: ROOM_SLOTS.topMid,
          },
        ],
      },
      {
        id: 'b10-f2',
        buildingId: 'building-10',
        label: '2nd Floor',
        order: 2,
        rooms: [
          {
            id: 'b10-201', floorId: 'b10-f2', name: 'Classroom 10-3', roomNumber: 'Rm 201',
            type: 'classroom',
            description: '2nd-floor classroom facing Main Road.',
            landmark: 'Top of the stairs, turn left.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b10-f3',
        buildingId: 'building-10',
        label: '3rd Floor',
        order: 3,
        rooms: [
          {
            id: 'b10-301', floorId: 'b10-f3', name: 'Classroom 10-4', roomNumber: 'Rm 301',
            type: 'classroom',
            description: '3rd-floor classroom facing Main Road.',
            landmark: 'Top of the 3rd-floor stairs, turn left.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b10-f4',
        buildingId: 'building-10',
        label: '4th Floor',
        order: 4,
        rooms: [
          {
            id: 'b10-401', floorId: 'b10-f4', name: 'Classroom 10-5', roomNumber: 'Rm 401',
            type: 'classroom',
            description: '4th-floor classroom facing Main Road.',
            landmark: 'Top of the 4th-floor stairs, turn left.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
    ],
  },

  // ── BUILDING 13 (Middle Striped Block below Bldg 14) ──
  {
    id: 'building-13',
    name: 'Building 13',
    shortName: 'Bldg 13',
    buildingNumber: '13',
    category: 'academic',
    description: 'Academic Classrooms · Central Campus',
    floorsCount: 4,
    center: { lat: 7.011988, lng: 125.497676 },
    entrance: {
      id: 'ent-13',
      name: 'Building 13 Entrance',
      coords: { lat: 7.012207, lng: 125.497471 },
    },
    polygon: [
      { lat: 7.012207, lng: 125.497471 },
      { lat: 7.012122, lng: 125.497406 },
      { lat: 7.011821, lng: 125.497796 },
      { lat: 7.011895, lng: 125.497853 },
    ],
    floors: [
      {
        id: 'b13-f1',
        buildingId: 'building-13',
        label: '1st Floor',
        order: 1,
        rooms: [
          {
            id: 'b13-101', floorId: 'b13-f1', name: 'Classroom 13-1', roomNumber: 'Rm 101',
            type: 'classroom',
            description: 'Ground-floor classroom in the central campus block.',
            landmark: 'Nearest room to the building entrance.',
            bounds: ROOM_SLOTS.topLeft,
          },
          {
            id: 'b13-102', floorId: 'b13-f1', name: 'Classroom 13-2', roomNumber: 'Rm 102',
            type: 'classroom',
            description: 'Ground-floor classroom, middle bay.',
            landmark: 'Middle of the ground-floor corridor.',
            bounds: ROOM_SLOTS.topMid,
          },
        ],
      },
      {
        id: 'b13-f2',
        buildingId: 'building-13',
        label: '2nd Floor',
        order: 2,
        rooms: [
          {
            id: 'b13-201', floorId: 'b13-f2', name: 'Classroom 13-3', roomNumber: 'Rm 201',
            type: 'classroom',
            description: '2nd-floor classroom in the central campus block.',
            landmark: 'Top of the stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b13-f3',
        buildingId: 'building-13',
        label: '3rd Floor',
        order: 3,
        rooms: [
          {
            id: 'b13-301', floorId: 'b13-f3', name: 'Classroom 13-4', roomNumber: 'Rm 301',
            type: 'classroom',
            description: '3rd-floor classroom in the central campus block.',
            landmark: 'Top of the 3rd-floor stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b13-f4',
        buildingId: 'building-13',
        label: '4th Floor',
        order: 4,
        rooms: [
          {
            id: 'b13-401', floorId: 'b13-f4', name: 'Classroom 13-5', roomNumber: 'Rm 401',
            type: 'classroom',
            description: '4th-floor classroom in the central campus block.',
            landmark: 'Top of the 4th-floor stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
    ],
  },

  // ── BUILDING 12 (Lower Striped Block below Bldg 13) ──
  {
    id: 'building-12',
    name: 'Building 12',
    shortName: 'Bldg 12',
    buildingNumber: '12',
    category: 'academic',
    description: 'Academic Classrooms · West Central Campus',
    floorsCount: 4,
    center: { lat: 7.011917, lng: 125.497556 },
    entrance: {
      id: 'ent-12',
      name: 'Building 12 Entrance',
      coords: { lat: 7.012113, lng: 125.497395 },
    },
    polygon: [
      { lat: 7.012113, lng: 125.497395 },
      { lat: 7.012023, lng: 125.497328 },
      { lat: 7.011725, lng: 125.497717 },
      { lat: 7.011806, lng: 125.497782 },
    ],
    floors: [
      {
        id: 'b12-f1',
        buildingId: 'building-12',
        label: '1st Floor',
        order: 1,
        rooms: [
          {
            id: 'b12-101', floorId: 'b12-f1', name: 'Classroom 12-1', roomNumber: 'Rm 101',
            type: 'classroom',
            description: 'Ground-floor classroom, west central campus.',
            landmark: 'Nearest room to the building entrance.',
            bounds: ROOM_SLOTS.topLeft,
          },
          {
            id: 'b12-102', floorId: 'b12-f1', name: 'Classroom 12-2', roomNumber: 'Rm 102',
            type: 'classroom',
            description: 'Ground-floor classroom, middle bay.',
            landmark: 'Middle of the ground-floor corridor.',
            bounds: ROOM_SLOTS.topMid,
          },
        ],
      },
      {
        id: 'b12-f2',
        buildingId: 'building-12',
        label: '2nd Floor',
        order: 2,
        rooms: [
          {
            id: 'b12-201', floorId: 'b12-f2', name: 'Classroom 12-3', roomNumber: 'Rm 201',
            type: 'classroom',
            description: '2nd-floor classroom, west central campus.',
            landmark: 'Top of the stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b12-f3',
        buildingId: 'building-12',
        label: '3rd Floor',
        order: 3,
        rooms: [
          {
            id: 'b12-301', floorId: 'b12-f3', name: 'Classroom 12-4', roomNumber: 'Rm 301',
            type: 'classroom',
            description: '3rd-floor classroom, west central campus.',
            landmark: 'Top of the 3rd-floor stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b12-f4',
        buildingId: 'building-12',
        label: '4th Floor',
        order: 4,
        rooms: [
          {
            id: 'b12-401', floorId: 'b12-f4', name: 'Classroom 12-5', roomNumber: 'Rm 401',
            type: 'classroom',
            description: '4th-floor classroom, west central campus.',
            landmark: 'Top of the 4th-floor stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
    ],
  },

  // ── BUILDING 9 (West Perimeter near Gate 2) ──
  {
    id: 'building-9',
    name: 'Building 9',
    shortName: 'Bldg 9',
    buildingNumber: '9',
    category: 'academic',
    description: 'Academic Building · West Perimeter',
    floorsCount: 2,
    center: { lat: 7.011883, lng: 125.497231 },
    entrance: {
      id: 'ent-9',
      name: 'Building 9 Entrance',
      coords: { lat: 7.012008, lng: 125.497145 },
    },
    polygon: [
      { lat: 7.012008, lng: 125.497145 },
      { lat: 7.011927, lng: 125.497088 },
      { lat: 7.011762, lng: 125.497316 },
      { lat: 7.011834, lng: 125.497375 },
    ],
    floors: [
      {
        id: 'b9-f1',
        buildingId: 'building-9',
        label: '1st Floor',
        order: 1,
        rooms: [
          {
            id: 'b9-101', floorId: 'b9-f1', name: 'Classroom 9-1', roomNumber: 'Rm 101',
            type: 'classroom',
            description: 'Ground-floor classroom on the west perimeter, near Gate 2.',
            landmark: 'Closest room to Exit Gate 2.',
            bounds: ROOM_SLOTS.topLeft,
          },
          {
            id: 'b9-102', floorId: 'b9-f1', name: 'Classroom 9-2', roomNumber: 'Rm 102',
            type: 'classroom',
            description: 'Ground-floor classroom, middle bay.',
            landmark: 'Middle of the ground-floor corridor.',
            bounds: ROOM_SLOTS.topMid,
          },
        ],
      },
      {
        id: 'b9-f2',
        buildingId: 'building-9',
        label: '2nd Floor',
        order: 2,
        rooms: [
          {
            id: 'b9-201', floorId: 'b9-f2', name: 'Classroom 9-3', roomNumber: 'Rm 201',
            type: 'classroom',
            description: 'Upper-floor classroom on the west perimeter.',
            landmark: 'Top of the stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
    ],
  },

  // ── BUILDING 1 (Northeast Campus, Green Roof) ──
  {
    id: 'building-1',
    name: 'Building 1',
    shortName: 'Bldg 1',
    buildingNumber: '1',
    category: 'academic',
    description: 'Academic Building · North-East Campus',
    floorsCount: 4,
    center: { lat: 7.012093, lng: 125.498086 },
    entrance: {
      id: 'ent-1',
      name: 'Building 1 Entrance',
      coords: { lat: 7.012244, lng: 125.498 },
    },
    polygon: [
      { lat: 7.012244, lng: 125.498 },
      { lat: 7.012021, lng: 125.498244 },
      { lat: 7.011947, lng: 125.498175 },
      { lat: 7.012159, lng: 125.497924 },
    ],
    floors: [
      {
        id: 'b1-f1',
        buildingId: 'building-1',
        label: '1st Floor',
        order: 1,
        rooms: [
          {
            id: 'b1-101', floorId: 'b1-f1', name: 'Classroom 1-1', roomNumber: 'Rm 101',
            type: 'classroom',
            description: 'Ground-floor classroom, north-east campus.',
            landmark: 'Nearest room to the building entrance.',
            bounds: ROOM_SLOTS.topLeft,
          },
          {
            id: 'b1-102', floorId: 'b1-f1', name: 'Classroom 1-2', roomNumber: 'Rm 102',
            type: 'classroom',
            description: 'Ground-floor classroom, middle bay.',
            landmark: 'Middle of the ground-floor corridor.',
            bounds: ROOM_SLOTS.topMid,
          },
        ],
      },
      {
        id: 'b1-f2',
        buildingId: 'building-1',
        label: '2nd Floor',
        order: 2,
        rooms: [
          {
            id: 'b1-201', floorId: 'b1-f2', name: 'Classroom 1-3', roomNumber: 'Rm 201',
            type: 'classroom',
            description: '2nd-floor classroom, north-east campus.',
            landmark: 'Top of the stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b1-f3',
        buildingId: 'building-1',
        label: '3rd Floor',
        order: 3,
        rooms: [
          {
            id: 'b1-301', floorId: 'b1-f3', name: 'Classroom 1-4', roomNumber: 'Rm 301',
            type: 'classroom',
            description: '3rd-floor classroom, north-east campus.',
            landmark: 'Top of the 3rd-floor stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b1-f4',
        buildingId: 'building-1',
        label: '4th Floor',
        order: 4,
        rooms: [
          {
            id: 'b1-401', floorId: 'b1-f4', name: 'Classroom 1-5', roomNumber: 'Rm 401',
            type: 'classroom',
            description: '4th-floor classroom, north-east campus.',
            landmark: 'Top of the 4th-floor stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
    ],
  },

  // ── FUNCTION ROOM (East Campus, Dark Red Roof) ──
  {
    id: 'function-room',
    name: 'Function Room',
    shortName: 'Function Rm',
    category: 'amenity',
    description: 'Events · Meetings · Special Functions',
    floorsCount: 1,
    center: { lat: 7.011856, lng: 125.49809 },
    entrance: {
      id: 'ent-func',
      name: 'Function Room West Entrance',
      coords: { lat: 7.012008, lng: 125.497966 },
    },
    polygon: [
      { lat: 7.012008, lng: 125.497966 },
      { lat: 7.011867, lng: 125.497923 },
      { lat: 7.011803, lng: 125.498128 },
      { lat: 7.011718, lng: 125.498103 },
      { lat: 7.011681, lng: 125.498236 },
      { lat: 7.011907, lng: 125.498309 },
      { lat: 7.012006, lng: 125.497966 },
    ],
    floors: [
      {
        id: 'func-f1',
        buildingId: 'function-room',
        label: 'Ground Floor',
        order: 1,
        rooms: [
          {
            id: 'func-hall', floorId: 'func-f1', name: 'Function Hall', roomNumber: 'Main Hall',
            type: 'facility',
            description: 'Main hall used for events, meetings and special functions.',
            landmark: 'Straight ahead from the west entrance.',
            bounds: ROOM_SLOTS.fullTop,
          },
          {
            id: 'func-prep', floorId: 'func-f1', name: 'Preparation Room', roomNumber: 'FR-02',
            type: 'facility',
            description: 'Preparation and staging room beside the main hall.',
            landmark: 'Left of the main hall doors.',
            bounds: ROOM_SLOTS.bottomLeft,
          },
          {
            id: 'func-storage', floorId: 'func-f1', name: 'Function Room Storage', roomNumber: 'FR-03',
            type: 'facility',
            description: 'Storage for chairs, tables and event equipment.',
            landmark: 'Right of the main hall doors.',
            bounds: ROOM_SLOTS.bottomRight,
          },
        ],
      },
    ],
  },

  // ── BUILDING 2 (East Campus, Long Building) ──
  {
    id: 'building-2',
    name: 'Building 2',
    shortName: 'Bldg 2',
    buildingNumber: '2',
    category: 'academic',
    description: 'Academic Building · East Campus',
    floorsCount: 4,
    center: { lat: 7.011724, lng: 125.498334 },
    entrance: {
      id: 'ent-2',
      name: 'Building 2 Entrance',
      coords: { lat: 7.011895, lng: 125.498334 },
    },
    polygon: [
      { lat: 7.011895, lng: 125.498334 },
      { lat: 7.011865, lng: 125.498437 },
      { lat: 7.01155, lng: 125.498336 },
      { lat: 7.011588, lng: 125.49823 },
    ],
    floors: [
      {
        id: 'b2-f1', buildingId: 'building-2', label: '1st Floor', order: 1,
        rooms: [
          {
            id: 'b2-101', floorId: 'b2-f1', name: 'Classroom 2-1', roomNumber: 'Rm 101', type: 'classroom',
            description: 'Ground-floor classroom, east campus.',
            landmark: 'Nearest room to the building entrance.',
            bounds: ROOM_SLOTS.topLeft,
          },
          {
            id: 'b2-102', floorId: 'b2-f1', name: 'Classroom 2-2', roomNumber: 'Rm 102', type: 'classroom',
            description: 'Ground-floor classroom, middle bay.',
            landmark: 'Middle of the ground-floor corridor.',
            bounds: ROOM_SLOTS.topMid,
          },
        ],
      },
      {
        id: 'b2-f2', buildingId: 'building-2', label: '2nd Floor', order: 2,
        rooms: [
          {
            id: 'b2-201', floorId: 'b2-f2', name: 'Classroom 2-3', roomNumber: 'Rm 201', type: 'classroom',
            description: '2nd-floor classroom, east campus.',
            landmark: 'Top of the stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b2-f3', buildingId: 'building-2', label: '3rd Floor', order: 3,
        rooms: [
          {
            id: 'b2-301', floorId: 'b2-f3', name: 'Classroom 2-4', roomNumber: 'Rm 301', type: 'classroom',
            description: '3rd-floor classroom, east campus.',
            landmark: 'Top of the 3rd-floor stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b2-f4', buildingId: 'building-2', label: '4th Floor', order: 4,
        rooms: [
          {
            id: 'b2-401', floorId: 'b2-f4', name: 'Classroom 2-5', roomNumber: 'Rm 401', type: 'classroom',
            description: '4th-floor classroom, east campus.',
            landmark: 'Top of the 4th-floor stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
    ],
  },

  // ── BUILDING 3 (East Perimeter parallel to Bldg 2) ──
  {
    id: 'building-3',
    name: 'Building 3',
    shortName: 'Bldg 3',
    buildingNumber: '3',
    category: 'academic',
    description: 'Academic Building · South-East Perimeter',
    floorsCount: 2,
    center: { lat: 7.011703, lng: 125.49846 },
    entrance: {
      id: 'ent-3',
      name: 'Building 3 Entrance',
      coords: { lat: 7.011793, lng: 125.498445 },
    },
    polygon: [
      { lat: 7.011793, lng: 125.498445 },
      { lat: 7.011755, lng: 125.498539 },
      { lat: 7.011498, lng: 125.498454 },
      { lat: 7.011534, lng: 125.498352 },
      { lat: 7.011792, lng: 125.498444 },
    ],
    floors: [
      {
        id: 'b3-f1', buildingId: 'building-3', label: '1st Floor', order: 1,
        rooms: [
          {
            id: 'b3-101', floorId: 'b3-f1', name: 'Classroom 3-1', roomNumber: 'Rm 101', type: 'classroom',
            description: 'Ground-floor classroom, south-east perimeter.',
            landmark: 'Nearest room to the building entrance.',
            bounds: ROOM_SLOTS.topLeft,
          },
          {
            id: 'b3-102', floorId: 'b3-f1', name: 'Classroom 3-2', roomNumber: 'Rm 102', type: 'classroom',
            description: 'Ground-floor classroom, middle bay.',
            landmark: 'Middle of the ground-floor corridor.',
            bounds: ROOM_SLOTS.topMid,
          },
        ],
      },
      {
        id: 'b3-f2', buildingId: 'building-3', label: '2nd Floor', order: 2,
        rooms: [
          {
            id: 'b3-201', floorId: 'b3-f2', name: 'Classroom 3-3', roomNumber: 'Rm 201', type: 'classroom',
            description: 'Upper-floor classroom, south-east perimeter.',
            landmark: 'Top of the stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
    ],
  },

  // ── BUILDING 4 (South-East Campus) ──
  {
    id: 'building-4',
    name: 'Building 4',
    shortName: 'Bldg 4',
    buildingNumber: '4',
    category: 'academic',
    description: 'Academic Building · South Campus',
    floorsCount: 4,
    center: { lat: 7.011489, lng: 125.49831 },
    entrance: {
      id: 'ent-4',
      name: 'Building 4 Entrance',
      coords: { lat: 7.011578, lng: 125.498229 },
    },
    polygon: [
      { lat: 7.011578, lng: 125.498229 },
      { lat: 7.011476, lng: 125.498193 },
      { lat: 7.011399, lng: 125.498391 },
      { lat: 7.011502, lng: 125.498425 },
    ],
    floors: [
      {
        id: 'b4-f1', buildingId: 'building-4', label: '1st Floor', order: 1,
        rooms: [
          {
            id: 'b4-101', floorId: 'b4-f1', name: 'Classroom 4-1', roomNumber: 'Rm 101', type: 'classroom',
            description: 'Ground-floor classroom, south campus.',
            landmark: 'Nearest room to the building entrance.',
            bounds: ROOM_SLOTS.topLeft,
          },
          {
            id: 'b4-102', floorId: 'b4-f1', name: 'Classroom 4-2', roomNumber: 'Rm 102', type: 'classroom',
            description: 'Ground-floor classroom, middle bay.',
            landmark: 'Middle of the ground-floor corridor.',
            bounds: ROOM_SLOTS.topMid,
          },
        ],
      },
      {
        id: 'b4-f2', buildingId: 'building-4', label: '2nd Floor', order: 2,
        rooms: [
          {
            id: 'b4-201', floorId: 'b4-f2', name: 'Classroom 4-3', roomNumber: 'Rm 201', type: 'classroom',
            description: '2nd-floor classroom, south campus.',
            landmark: 'Top of the stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b4-f3', buildingId: 'building-4', label: '3rd Floor', order: 3,
        rooms: [
          {
            id: 'b4-301', floorId: 'b4-f3', name: 'Classroom 4-4', roomNumber: 'Rm 301', type: 'classroom',
            description: '3rd-floor classroom, south campus.',
            landmark: 'Top of the 3rd-floor stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b4-f4', buildingId: 'building-4', label: '4th Floor', order: 4,
        rooms: [
          {
            id: 'b4-401', floorId: 'b4-f4', name: 'Classroom 4-5', roomNumber: 'Rm 401', type: 'classroom',
            description: '4th-floor classroom, south campus.',
            landmark: 'Top of the 4th-floor stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
    ],
  },

  // ── BUILDING 5 (South Center Campus) ──
  {
    id: 'building-5',
    name: 'Building 5',
    shortName: 'Bldg 5',
    buildingNumber: '5',
    category: 'academic',
    description: 'Academic Building · South Campus near Gate 3',
    floorsCount: 4,
    center: { lat: 7.011602, lng: 125.498022 },
    entrance: {
      id: 'ent-5',
      name: 'Building 5 North Entrance',
      coords: { lat: 7.011711, lng: 125.497878 },
    },
    polygon: [
      { lat: 7.011711, lng: 125.497878 },
      { lat: 7.011611, lng: 125.497849 },
      { lat: 7.011496, lng: 125.498161 },
      { lat: 7.011588, lng: 125.498199 },
    ],
    floors: [
      {
        id: 'b5-f1', buildingId: 'building-5', label: '1st Floor', order: 1,
        rooms: [
          {
            id: 'b5-101', floorId: 'b5-f1', name: 'Classroom 5-1', roomNumber: 'Rm 101', type: 'classroom',
            description: 'Ground-floor classroom, south campus near Gate 3.',
            landmark: 'Nearest room to the north entrance.',
            bounds: ROOM_SLOTS.topLeft,
          },
          {
            id: 'b5-102', floorId: 'b5-f1', name: 'Classroom 5-2', roomNumber: 'Rm 102', type: 'classroom',
            description: 'Ground-floor classroom, middle bay.',
            landmark: 'Middle of the ground-floor corridor.',
            bounds: ROOM_SLOTS.topMid,
          },
        ],
      },
      {
        id: 'b5-f2', buildingId: 'building-5', label: '2nd Floor', order: 2,
        rooms: [
          {
            id: 'b5-201', floorId: 'b5-f2', name: 'Classroom 5-3', roomNumber: 'Rm 201', type: 'classroom',
            description: '2nd-floor classroom, south campus near Gate 3.',
            landmark: 'Top of the stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b5-f3', buildingId: 'building-5', label: '3rd Floor', order: 3,
        rooms: [
          {
            id: 'b5-301', floorId: 'b5-f3', name: 'Classroom 5-4', roomNumber: 'Rm 301', type: 'classroom',
            description: '3rd-floor classroom, south campus near Gate 3.',
            landmark: 'Top of the 3rd-floor stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
      {
        id: 'b5-f4', buildingId: 'building-5', label: '4th Floor', order: 4,
        rooms: [
          {
            id: 'b5-401', floorId: 'b5-f4', name: 'Classroom 5-5', roomNumber: 'Rm 401', type: 'classroom',
            description: '4th-floor classroom, south campus near Gate 3.',
            landmark: 'Top of the 4th-floor stairs, first door.',
            bounds: ROOM_SLOTS.topLeft,
          },
        ],
      },
    ],
  },

  // ── CANTEEN (Central Courtyard) ──
  {
    id: 'canteen',
    name: 'School Canteen',
    shortName: 'Canteen',
    category: 'amenity',
    description: 'Dining Area · Student & Visitor Cafeteria',
    floorsCount: 1,
    center: { lat: 7.011764, lng: 125.497964 },
    entrance: {
      id: 'ent-canteen',
      name: 'Canteen Entrance',
      coords: { lat: 7.011849, lng: 125.497942 },
    },
    polygon: [
      { lat: 7.011849, lng: 125.497942 },
      { lat: 7.011823, lng: 125.498016 },
      { lat: 7.011677, lng: 125.497993 },
      { lat: 7.011706, lng: 125.497907 },
    ],
    floors: [
      {
        id: 'can-f1',
        buildingId: 'canteen',
        label: 'Ground Floor',
        order: 1,
        rooms: [
          {
            id: 'can-hall', floorId: 'can-f1', name: 'Dining Hall', roomNumber: 'Main', type: 'facility',
            description: 'Main student and visitor dining area.',
            landmark: 'Straight ahead from the main entrance.',
            bounds: ROOM_SLOTS.fullTop,
          },
          {
            id: 'can-counter', floorId: 'can-f1', name: 'Food Counter', roomNumber: 'CAN-02', type: 'facility',
            description: 'Serving counter and refreshment stalls.',
            landmark: 'Left side of the dining hall.',
            bounds: ROOM_SLOTS.bottomLeft,
          },
          {
            id: 'can-kitchen', floorId: 'can-f1', name: 'Canteen Kitchen', roomNumber: 'CAN-03', type: 'facility',
            description: 'Food preparation and storage area.',
            landmark: 'Right side behind the serving counter.',
            bounds: ROOM_SLOTS.bottomRight,
          },
        ],
      },
    ],
  },

  // ── UTILITY BUILDING (South Central) ──
  {
    id: 'utility-bldg',
    name: 'Utility Building',
    shortName: 'Utility',
    category: 'amenity',
    description: 'Maintenance & Campus Facilities',
    floorsCount: 1,
    center: { lat: 7.011656, lng: 125.498139 },
    entrance: {
      id: 'ent-util',
      name: 'Utility Entrance',
      coords: { lat: 7.011741, lng: 125.498037 },
    },
    polygon: [
      { lat: 7.011741, lng: 125.498037 },
      { lat: 7.011668, lng: 125.498019 },
      { lat: 7.011599, lng: 125.498204 },
      { lat: 7.011673, lng: 125.498229 },
    ],
    floors: [
      {
        id: 'util-f1',
        buildingId: 'utility-bldg',
        label: 'Ground Floor',
        order: 1,
        rooms: [
          {
            id: 'util-main', floorId: 'util-f1', name: 'Utility Workshop', roomNumber: 'Main', type: 'facility',
            description: 'Main maintenance and campus facilities workshop.',
            landmark: 'Straight ahead from the utility entrance.',
            bounds: ROOM_SLOTS.fullTop,
          },
          {
            id: 'util-tools', floorId: 'util-f1', name: 'Tool & Supply Room', roomNumber: 'UTL-02', type: 'facility',
            description: 'Storage for campus maintenance tools and supplies.',
            landmark: 'Left side of the workshop.',
            bounds: ROOM_SLOTS.bottomLeft,
          },
          {
            id: 'util-office', floorId: 'util-f1', name: 'Maintenance Office', roomNumber: 'UTL-03', type: 'office',
            description: 'Facilities and maintenance staff office.',
            landmark: 'Right side of the workshop.',
            bounds: ROOM_SLOTS.bottomRight,
          },
        ],
      },
    ],
  },
];

export const SECTIONS: Section[] = [
  {
    id: 'sec-yakan',
    name: 'Yakan',
    gradeLevel: 8,
    roomId: 'room-yakan',
    buildingId: 'building-14',
    floorId: 'b14-f1',
    adviser: 'Faculty Staff',
    schoolYear: '2026-2027',
  },
];

export const SEARCH_INDEX: SearchableItem[] = [
  {
    id: 'search-yakan',
    title: 'Yakan',
    subtitle: 'Grade 8 Section · Building 14, 1st Floor, Room 101',
    category: 'section',
    buildingId: 'building-14',
    floorId: 'b14-f1',
    roomId: 'room-yakan',
    sectionId: 'sec-yakan',
  },
  {
    id: 'search-b14',
    title: 'Building 14 (Grade 8)',
    subtitle: 'Target Building · Section Yakan · Central Campus',
    category: 'facility',
    buildingId: 'building-14',
    floorId: 'b14-f1',
    roomId: 'room-yakan',
  },
  {
    id: 'search-gym',
    title: 'School Gymnasium',
    subtitle: 'Covered Court · Stage · Assembly Hall',
    category: 'facility',
    buildingId: 'gymnasium',
    floorId: 'gym-f1',
    roomId: 'gym-court',
  },
  {
    id: 'search-b10',
    title: 'Building 10',
    subtitle: 'Academic · North-West along Main Road',
    category: 'facility',
    buildingId: 'building-10',
    floorId: 'b10-f1',
    roomId: 'b10-101',
  },
  {
    id: 'search-canteen',
    title: 'School Canteen',
    subtitle: 'Dining Area · Central Campus',
    category: 'facility',
    buildingId: 'canteen',
    floorId: 'can-f1',
    roomId: 'can-hall',
  },
  {
    id: 'search-funcroom',
    title: 'Function Room',
    subtitle: 'Events & Meetings · East Campus',
    category: 'facility',
    buildingId: 'function-room',
    floorId: 'func-f1',
    roomId: 'func-hall',
  },
  {
    id: 'search-b1',
    title: 'Building 1',
    subtitle: 'Academic · North-East Campus',
    category: 'facility',
    buildingId: 'building-1',
    floorId: 'b1-f1',
    roomId: 'b1-101',
  },
  {
    id: 'search-b4',
    title: 'Building 4',
    subtitle: 'Academic · South Campus',
    category: 'facility',
    buildingId: 'building-4',
    floorId: 'b4-f1',
    roomId: 'b4-101',
  },
  {
    id: 'search-b5',
    title: 'Building 5',
    subtitle: 'Academic · South Campus near Gate 3',
    category: 'facility',
    buildingId: 'building-5',
    floorId: 'b5-f1',
    roomId: 'b5-101',
  },
];


// ═══════════════════════════════════════════════════════════════
// LOOKUP HELPERS
// ═══════════════════════════════════════════════════════════════
export const getBuildingById = (id: string): Building | null =>
  BUILDINGS.find((b) => b.id === id) ?? null;

export const getFloorById = (floorId: string): Floor | null => {
  for (const b of BUILDINGS) {
    const f = b.floors.find((fl) => fl.id === floorId);
    if (f) return f;
  }
  return null;
};

export const getRoomById = (roomId: string): Room | null => {
  for (const b of BUILDINGS) {
    for (const f of b.floors) {
      const r = f.rooms.find((rm) => rm.id === roomId);
      if (r) return r;
    }
  }
  return null;
};

/** Floors sorted bottom-to-top for display (1F first). */
export const getSortedFloors = (building: Building): Floor[] =>
  [...building.floors].sort((a, b) => a.order - b.order);

/** Total rooms in a building — used for the floor card subtitle. */
export const countRooms = (building: Building): number =>
  building.floors.reduce((sum, f) => sum + f.rooms.length, 0);

/** Real Section record for a room, or null. Never invents a section. */
export const getSectionForRoom = (room: Room): Section | null => {
  if (!room.sectionId) return null;
  return SECTIONS.find((s) => s.id === room.sectionId) ?? null;
};

// ═══════════════════════════════════════════════════════════════
// DEV-ONLY DATA INTEGRITY CHECK
// Verifies: unique ids, floor↔room linkage, 3 rooms per building.
// ═══════════════════════════════════════════════════════════════
if (import.meta.env.DEV) {
  const seenRoomIds = new Set<string>();
  const seenFloorIds = new Set<string>();

  BUILDINGS.forEach((b) => {
    if (b.floorsCount !== b.floors.length) {
      console.warn(
        `[campusData] ${b.id}: floorsCount=${b.floorsCount} but floors.length=${b.floors.length}`
      );
    }

    let roomTotal = 0;
    b.floors.forEach((f) => {
      if (seenFloorIds.has(f.id)) console.warn(`[campusData] duplicate floor id: ${f.id}`);
      seenFloorIds.add(f.id);

      if (f.buildingId !== b.id) {
        console.warn(`[campusData] floor ${f.id} has buildingId=${f.buildingId}, expected ${b.id}`);
      }

      if (f.rooms.length === 0) {
        console.warn(`[campusData] floor ${f.id} has no rooms`);
      }

      f.rooms.forEach((r) => {
        roomTotal += 1;
        if (seenRoomIds.has(r.id)) console.warn(`[campusData] duplicate room id: ${r.id}`);
        seenRoomIds.add(r.id);
        if (r.floorId !== f.id) {
          console.warn(`[campusData] room ${r.id} has floorId=${r.floorId}, expected ${f.id}`);
        }
      });
    });

    if (roomTotal < 3) {
      console.warn(`[campusData] ${b.id} has ${roomTotal} rooms, expected at least 3`);
    }
  });
}
