# Doña Carmen Denia National High School — Visitor Navigation Web App

A welcoming, mobile-first school visitor navigation web application created according to:
- **Design Brief:** `d:\school-visitor-navigation-design-brief.md`
- **Project Planning:** `d:\school-visitor-navigation-planning.md`

## 🌟 Key Features

1. **Interactive Campus Map**:
   - Centered on Doña Carmen Denia National High School (Toril, Davao City).
   - High-contrast building footprints with clear boundary outlines.
   - Distinct **Warm Amber (`#F2B544`)** highlighting for the designated **Tech Building** (identified in satellite reference screenshot).
   - Real-time Satellite / Standard Map mode toggle.
   - Intuitive touch zoom controls and compass orientation.

2. **Smart Destination Search**:
   - Instant search across Sections, Classrooms, Offices, and Facilities.
   - Category filtering chips (`All`, `Sections`, `Offices`, `Rooms`, `Facilities`).
   - Integrated primary sample search for section **Yakan** (Room 101, Ground Floor, Tech Building).
   - Friendly empty-state with popular search recommendations.

3. **Building & Multi-Floor Details Drawer**:
   - Bottom sheet on mobile / side panel on desktop.
   - Building description, active status, and floor-level chips (`1F`, `2F`, `3F`).
   - Room and section directory per floor.

4. **Detailed Floor Plan View**:
   - Interactive SVG floor layout canvas with corridor, room labels, stairs, and main entrance indicators.
   - Highlights the selected room (e.g., Yakan) with a dedicated star marker.
   - Room click interaction to inspect room details.

5. **Outdoor & Indoor Directions Handover**:
   - **Pre-permission Privacy Dialog:** Explains why location is needed in plain language before browser geolocation prompts.
   - **Manual Gate Fallback:** If GPS is denied or unavailable, visitors can pick a starting point (e.g. Main Gate) without needing GPS.
   - **Active Navigation:** High-contrast blue animated route line (`#2878D0`), live location dot, distance readout (~85m), and walking time estimate (~1 min).
   - **Indoor Guidance Transition:** When arriving at the building entrance, displays step-by-step guidance (`Entrance → Ground Floor → Turn left to Room 101`) with clear notice regarding standard phone indoor GPS limitations.

---

## 🛠️ Tech Stack

- **Framework:** React 19 + TypeScript
- **Bundler:** Vite
- **Styling:** Tailwind CSS (configured with brand tokens: `#17324D` Navy, `#277A5B` Green, `#F2B544` Amber, `#2878D0` Route Blue)
- **Icons:** Lucide React

---

## 🚀 Running the Project

```bash
cd "C:\Users\aball\.gemini\antigravity\scratch\school-visitor-nav"

# Start the Vite development server
npm run dev

# Build for production
npm run build
```
