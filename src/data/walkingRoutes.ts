import type { Coordinate, CustomWalkingRoute } from '../types/campus';

export const DEFAULT_WALKING_ROUTES: CustomWalkingRoute[] = [
  {
    id: 'exit-gate-1_to_building-14',
    fromGateId: 'exit-gate-1',
    toBuildingId: 'building-14',
    name: 'Gate 1 (Main Road) → Building 14 (Grade 8)',
    waypoints: [
      { lat: 7.012539, lng: 125.497694 },
      { lat: 7.012460, lng: 125.497670 },
      { lat: 7.012370, lng: 125.497610 },
      { lat: 7.012303, lng: 125.497552 },
    ],
    steps: [
      {
        id: 's1',
        instruction: 'Enter through Gate 1 (Main Road) and walk past the Gymnasium on your left.',
        landmark: 'Gymnasium',
        distanceMeters: 25,
      },
      {
        id: 's2',
        instruction: 'Follow the covered corridor walkway south toward the central courtyard.',
        landmark: 'Covered Walkway',
        distanceMeters: 30,
      },
      {
        id: 's3',
        instruction: 'Turn right into Building 14 North Entrance. Section Yakan (Rm 101) is on the ground floor.',
        landmark: 'Building 14 Entrance',
        distanceMeters: 15,
      },
    ],
  },
  {
    id: 'exit-gate-2_to_building-14',
    fromGateId: 'exit-gate-2',
    toBuildingId: 'building-14',
    name: 'Gate 2 (West Side) → Building 14 (Grade 8)',
    waypoints: [
      { lat: 7.012073, lng: 125.497145 },
      { lat: 7.012140, lng: 125.497260 },
      { lat: 7.012220, lng: 125.497420 },
      { lat: 7.012303, lng: 125.497552 },
    ],
    steps: [
      {
        id: 's1',
        instruction: 'Enter via Gate 2 on the west perimeter near Building 9.',
        landmark: 'Gate 2 Entrance',
        distanceMeters: 20,
      },
      {
        id: 's2',
        instruction: 'Proceed east along the paved walkway between Building 10 and Building 13.',
        landmark: 'Main Walkway',
        distanceMeters: 35,
      },
      {
        id: 's3',
        instruction: 'Arrive at Building 14 North Entrance directly ahead.',
        landmark: 'Building 14 Entrance',
        distanceMeters: 20,
      },
    ],
  },
  {
    id: 'exit-gate-3_to_building-14',
    fromGateId: 'exit-gate-3',
    toBuildingId: 'building-14',
    name: 'Gate 3 (South Perimeter) → Building 14 (Grade 8)',
    waypoints: [
      { lat: 7.011486, lng: 125.497931 },
      { lat: 7.011680, lng: 125.497920 },
      { lat: 7.011880, lng: 125.497820 },
      { lat: 7.012110, lng: 125.497680 },
      { lat: 7.012303, lng: 125.497552 },
    ],
    steps: [
      {
        id: 's1',
        instruction: 'Enter through Gate 3 behind Building 5 on the south perimeter.',
        landmark: 'Gate 3',
        distanceMeters: 25,
      },
      {
        id: 's2',
        instruction: 'Walk north along the main corridor passing the School Canteen on your left.',
        landmark: 'School Canteen',
        distanceMeters: 45,
      },
      {
        id: 's3',
        instruction: 'Continue north across the central courtyard toward Building 14 Entrance.',
        landmark: 'Building 14 Entrance',
        distanceMeters: 30,
      },
    ],
  },
];

export function getRouteKey(fromGateId: string, toBuildingId: string): string {
  return `${fromGateId}_to_${toBuildingId}`;
}

export function buildFallbackWaypoints(
  start: Coordinate,
  end: Coordinate
): Coordinate[] {
  // If no custom route exists yet, create a 3-point corridor path
  const midLat = (start.lat + end.lat) / 2;
  const midLng = (start.lng + end.lng) / 2;
  return [
    start,
    { lat: midLat + 0.00003, lng: start.lng },
    { lat: midLat, lng: midLng },
    end,
  ];
}
