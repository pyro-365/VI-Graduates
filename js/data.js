// VI Graduates — Master Campus Data & Sandbox Configuration
// Source of truth: Map and Coordination/03_Game_Data/Campus_Coordinate_Map.csv & Campus_Level_Data.json
// Coordinate convention: +X east, +Y up, +Z north, origin = Main gate centre (ID 1).

export const GAME_TITLE = 'VI Graduates';
export const THREE_VERSION = '0.170.0';
export const SAVE_STORAGE_KEY = 'vi_graduates_save_v1';

export const INTRO_VIDEOS = [
  {
    src: './Intro/GamingFirst_Page.mp4',
    title: 'VI Graduates',
    subtitle: 'Title Card',
  },
  {
    src: './Intro/Characters_Reveal.mp4',
    title: 'Meet the Batch',
    subtitle: 'Character Reveal',
  },
];

// Cast metadata (colors match original character turnaround sheets in ./Characters/)
export const CAST = [
  {
    id: 'prink',
    name: 'Prink',
    role: 'Player · CSE Student',
    color: '#34497a',
    accent: '#6c87c4',
    portrait: './assets/portraits/prink.png',
  },
  {
    id: 'ajitha',
    name: 'Ajitha',
    role: 'Guide · AI & DS',
    color: '#8f6fb8',
    accent: '#cbb4eb',
    portrait: './assets/portraits/ajitha.png',
  },
  {
    id: 'gopal',
    name: 'Gopal',
    role: 'Classmate · Mech',
    color: '#a83c38',
    accent: '#e07a76',
    portrait: './assets/portraits/gopal.png',
  },
  {
    id: 'keerthi',
    name: 'Keerthi',
    role: 'Classmate · Library Lead',
    color: '#c99023',
    accent: '#f0c563',
    portrait: './assets/portraits/keerthi.png',
  },
  {
    id: 'mathi',
    name: 'Mathi',
    role: 'Classmate · ECE',
    color: '#226f7e',
    accent: '#67b7c7',
    portrait: './assets/portraits/mathi.png',
  },
  {
    id: 'santa',
    name: 'Santa',
    role: 'Senior · Hostel Rep',
    color: '#3e6939',
    accent: '#7ab374',
    portrait: './assets/portraits/santa.png',
  },
];

// All 17 campus locations matching CSV/JSON IDs and block-centre coordinates (metres).
// Detailed exterior architecture: IDs 1, 2, 4, 14, and 7 (AI & DS).
export const BUILDINGS = [
  {
    id: 1,
    code: 'GATE',
    name: 'Main gate and security',
    shortName: 'Main Gate',
    role: 'Entry / player spawn',
    x: 0, z: 0, y: 0,
    w: 24, d: 7, h: 9.5,
    color: '#e5d4b7',
    roofColor: '#4c5f7a',
    detailed: true,
    solid: false, // Walk-through archway; pillars have their own colliders
    door: { x: 0, z: 5.5, dir: 'N', label: 'Main Gate Info' },
    assets: 'Gate, security cabin, barrier, pedestrian crossing',
  },
  {
    id: 2,
    code: 'ADMIN',
    name: 'Administration and clock tower',
    shortName: 'Administration',
    role: 'Central landmark / story hub',
    x: 0, z: 70, y: 0,
    w: 58, d: 26, h: 16,
    color: '#ebd9be',
    roofColor: '#465d82',
    detailed: true,
    solid: true,
    door: { x: 0, z: 53.5, dir: 'S', label: 'Administration Entrance' },
    assets: 'Clock tower, reception, offices, central plaza',
  },
  {
    id: 3,
    code: 'S&H',
    name: 'Science and Humanities',
    shortName: 'Science & Hum.',
    role: 'Academic block',
    x: -105, z: 35, y: 0,
    w: 44, d: 24, h: 13,
    color: '#dfc9a9',
    roofColor: '#566f94',
    detailed: false,
    solid: true,
    door: { x: -80.5, z: 35, dir: 'E', label: 'S&H Entrance' },
    assets: 'Classrooms, lecture hall, science lab props',
  },
  {
    id: 4,
    code: 'LIB',
    name: 'Library',
    shortName: 'Library',
    role: 'Study / clue location',
    x: -105, z: 75, y: 0,
    w: 44, d: 24, h: 13.5,
    color: '#e7d2b5',
    roofColor: '#365a8a',
    detailed: true,
    solid: true,
    door: { x: -80.5, z: 75, dir: 'E', label: 'Library Entrance' },
    assets: 'Bookshelves, reading desks, notice board, archive',
  },
  {
    id: 5,
    code: 'CIVIL',
    name: 'Civil Engineering',
    shortName: 'Civil Eng.',
    role: 'Academic / practical mission',
    x: -105, z: 115, y: 0,
    w: 44, d: 24, h: 12.5,
    color: '#d8c2a5',
    roofColor: '#b57b3b',
    detailed: false,
    solid: true,
    door: { x: -80.5, z: 115, dir: 'E', label: 'Civil Entrance' },
    assets: 'Survey tripod, civil models, crane model',
  },
  {
    id: 6,
    code: 'MECH',
    name: 'Mechanical Engineering and workshop',
    shortName: 'Mechanical',
    role: 'Workshop / practical mission',
    x: -105, z: 155, y: 0,
    w: 44, d: 24, h: 11.5,
    color: '#c9bfae',
    roofColor: '#4c5b6e',
    detailed: false,
    solid: true,
    door: { x: -80.5, z: 155, dir: 'E', label: 'Mechanical Workshop' },
    assets: 'Workbenches, machine models, workshop equipment',
  },
  {
    id: 7,
    code: 'AI&DS',
    name: 'AI and Data Science',
    shortName: 'AI & DS',
    role: 'Academic / technology mission',
    x: 105, z: 35, y: 0,
    w: 44, d: 22, h: 13.5,
    color: '#dde5ee',
    roofColor: '#255e8c',
    detailed: true,
    solid: true,
    door: { x: 80.5, z: 35, dir: 'W', label: 'AI & DS Entrance' },
    assets: 'Computer lab, AI exhibit, data visualisation screens',
  },
  {
    id: 8,
    code: 'CSE',
    name: 'Computer Science',
    shortName: 'CSE',
    role: 'Academic / coding mission',
    x: 105, z: 70, y: 0,
    w: 44, d: 22, h: 13,
    color: '#d4dde7',
    roofColor: '#365578',
    detailed: false,
    solid: true,
    door: { x: 80.5, z: 70, dir: 'W', label: 'CSE Entrance' },
    assets: 'Computer lab, server rack props, coding displays',
  },
  {
    id: 9,
    code: 'IT',
    name: 'Information Technology',
    shortName: 'IT',
    role: 'Academic / network mission',
    x: 105, z: 105, y: 0,
    w: 44, d: 22, h: 13,
    color: '#d8e0e8',
    roofColor: '#2c6c78',
    detailed: false,
    solid: true,
    door: { x: 80.5, z: 105, dir: 'W', label: 'IT Entrance' },
    assets: 'Computer lab, network racks, router props',
  },
  {
    id: 10,
    code: 'ECE',
    name: 'Electronics and Communication',
    shortName: 'ECE',
    role: 'Academic / signal mission',
    x: 105, z: 140, y: 0,
    w: 44, d: 22, h: 12.5,
    color: '#dfd5c6',
    roofColor: '#48607e',
    detailed: false,
    solid: true,
    door: { x: 80.5, z: 140, dir: 'W', label: 'ECE Entrance' },
    assets: 'Antenna model, circuit boards, communication lab',
  },
  {
    id: 11,
    code: 'EEE',
    name: 'Electrical and Electronics',
    shortName: 'EEE',
    role: 'Academic / power mission',
    x: 105, z: 175, y: 0,
    w: 44, d: 18, h: 12,
    color: '#ddd0bd',
    roofColor: '#5c6670',
    detailed: false,
    solid: true,
    door: { x: 80.5, z: 175, dir: 'W', label: 'EEE Entrance' },
    assets: 'Electrical panels, motor display, safety signs',
  },
  {
    id: 12,
    code: 'HOSTEL',
    name: "Boys' hostel",
    shortName: "Boys' Hostel",
    role: 'Residential / character hub',
    x: -120, z: 205, y: 0,
    w: 52, d: 22, h: 20,
    color: '#e0cbb2',
    roofColor: '#7a5846',
    detailed: false,
    solid: true,
    door: { x: -120, z: 192, dir: 'S', label: "Boys' Hostel Gate" },
    assets: 'Hostel rooms, common room, courtyard',
  },
  {
    id: 13,
    code: 'MESS',
    name: 'Hostel mess',
    shortName: 'Hostel Mess',
    role: 'Food / social hub',
    x: -35, z: 205, y: 0,
    w: 44, d: 22, h: 11,
    color: '#e6cfa9',
    roofColor: '#a8643a',
    detailed: false,
    solid: true,
    door: { x: -35, z: 192, dir: 'S', label: 'Hostel Mess Entrance' },
    assets: 'Serving counter, tables, kitchen access',
  },
  {
    id: 14,
    code: 'CANTEEN',
    name: 'Canteen',
    shortName: 'Canteen',
    role: 'Social hub / side quests',
    x: 0, z: 145, y: 0,
    w: 44, d: 18, h: 8.5,
    color: '#f2e0c4',
    roofColor: '#c45b38',
    detailed: true,
    solid: true,
    door: { x: 0, z: 133.5, dir: 'S', label: 'Canteen Counter' },
    assets: 'Counter, outdoor tables, shaded seating',
  },
  {
    id: 15,
    code: 'AUDI',
    name: 'Auditorium',
    shortName: 'Auditorium',
    role: 'Event / story mission',
    x: 65, z: 205, y: 0,
    w: 56, d: 24, h: 15.5,
    color: '#e2d4be',
    roofColor: '#36588c',
    detailed: false,
    solid: true,
    door: { x: 65, z: 191, dir: 'S', label: 'Auditorium Foyer' },
    assets: 'Stage, seating, backstage corridor',
  },
  {
    id: 16,
    code: 'GROUND',
    name: 'Playground',
    shortName: 'Playground',
    role: 'Outdoor mission / event',
    x: 155, z: 205, y: 0,
    w: 68, d: 34, h: 0.2,
    color: '#5ca350',
    roofColor: '#c9724b',
    detailed: false,
    solid: false, // Walkable sports field
    isGround: true,
    door: { x: 121, z: 196, dir: 'W', label: 'Playground Entry' },
    assets: 'Field markings, goal posts, benches',
  },
  {
    id: 17,
    code: 'BUS',
    name: 'Day-scholar bus parking',
    shortName: 'Bus Parking',
    role: 'Transport / optional start point',
    x: 145, z: 0, y: 0,
    w: 54, d: 26, h: 0.2,
    color: '#636c77',
    roofColor: '#e0a92b',
    detailed: false,
    solid: false, // Walkable lot with painted bays & simple buses
    isParking: true,
    door: { x: 117, z: 8, dir: 'W', label: 'Bus Bay Crossing' },
    assets: 'Bus bays, pedestrian crossing, shelter',
  },
];

// Checkpoints from Player_Navigation_Plan.md
export const CHECKPOINTS = [
  { id: 'CP01', buildingId: 1, name: 'Main Gate', x: -7, z: 12 },
  { id: 'CP02', buildingId: 2, name: 'Admin Courtyard', x: 11, z: 46 },
  { id: 'CP03', buildingId: 14, name: 'Canteen Seating', x: 14, z: 128 },
  { id: 'CP04', buildingId: 4, name: 'Library Entrance', x: -73, z: 75 },
  { id: 'CP05', buildingId: 15, name: 'Auditorium Foyer', x: 54, z: 185 },
];

// Spawn points (primary: ID 1 main gate; alternate: ID 17 bus parking)
export const SPAWN_POINTS = {
  main: { x: 0, z: 12, yaw: 0 }, // Facing +Z (north) toward Admin Clock Tower
  bus: { x: 116, z: 10, yaw: -Math.PI / 2 },
};

// World bounds for compound wall & player clamping
export const WORLD_BOUNDS = {
  minX: -162,
  maxX: 198,
  minZ: -16,
  maxZ: 230,
};

// Orthogonal paved road segments (center X/Z, width, depth) matching the 2D blueprint
export const ROADS = [
  // South cross road (inside Main Gate)
  { x: 0, z: 15, w: 302, d: 10, axis: 'x' },
  // West Campus Avenue
  { x: -65, z: 102, w: 10, d: 180, axis: 'z' },
  // East Campus Avenue
  { x: 65, z: 102, w: 10, d: 180, axis: 'z' },
  // Mid cross road (between Admin and Canteen)
  { x: 0, z: 108, w: 130, d: 8, axis: 'x' },
  // North cross road (connecting Hostel, Mess, Auditorium, Playground)
  { x: -2, z: 189, w: 298, d: 8, axis: 'x' },
  // Outer West Loop
  { x: -146, z: 102, w: 9, d: 180, axis: 'z' },
  // Outer East Loop
  { x: 146, z: 102, w: 9, d: 180, axis: 'z' },
];

// Single dynamic mission marker container (populated from active story mission in main.js)
export const INITIAL_MISSION_MARKERS = [
  {
    id: 'active_story',
    label: 'Y1',
    title: 'Find Classroom',
    description: 'Start Year 1 as Mathi at Science & Humanities (ID 3).',
    x: -78,
    z: 35,
    color: '#e5a01d',
    active: true,
    isTest: false,
  },
];

// Initial Phone messages (friendly campus start for Year 1 — Mathi!)
export const INITIAL_MESSAGES = [
  {
    id: 'msg_ajitha_1',
    senderId: 'ajitha',
    senderName: 'Ajitha',
    time: '08:20',
    unread: true,
    text: 'Mathi! Welcome to Year 1. Watch out for strict rules in Science & Humanities (ID 3) — follow the golden marker on your map.',
  },
  {
    id: 'msg_keerthi_1',
    senderId: 'keerthi',
    senderName: 'Keerthi',
    time: '08:24',
    unread: true,
    text: 'If you scroll instead of finishing tasks, everything lands at once at the Year-End Final! Meet me at the Canteen (ID 14) soon.',
  },
  {
    id: 'msg_santa_1',
    senderId: 'santa',
    senderName: 'Santa',
    time: '08:28',
    unread: false,
    text: 'Five save checkpoints (CP01–CP05) are active around campus. Press E near any teal beacon to save to localStorage.',
  },
];

// Initial student meters (per prompt)
export const DEFAULT_METERS = {
  cgpa: 8.2,        // 0.0 – 10.0
  friendship: 45,   // 0 – 100
  love: 20,         // 0 – 100
  energy: 85,       // 0 – 100
  attendance: 90,   // 0 – 100 (%)
};

// Sandbox Dialogue Tree for the Test Guide NPC (demonstrates 2-4 reply choices + meter updates + timer)
export function getTestGuideDialogue() {
  return {
    id: 'dlg_test_guide',
    speakerId: 'ajitha',
    speaker: 'Ajitha',
    role: 'Campus Guide · Test Marker (No Missions Yet)',
    text: 'Hey! Everything here is a live campus sandbox — no missions are active yet. What would you like to test?',
    choices: [
      {
        id: 'choice_chat',
        label: 'Catch up about the semester (+Friendship, -Energy)',
        effects: { friendship: 5, energy: -3 },
        next: {
          speakerId: 'ajitha',
          speaker: 'Ajitha',
          role: 'Campus Guide',
          text: 'Nice! The batch is excited for final year. Your Friendship and Energy meters just updated live.',
          choices: [
            {
              id: 'choice_flirt',
              label: 'Compliment her campus map notes (+Love, +Friendship)',
              effects: { love: 4, friendship: 2 },
              next: {
                speakerId: 'ajitha',
                speaker: 'Ajitha',
                role: 'Campus Guide',
                text: 'Aww, thanks! Glad the IDs match the CSV this time. Ready to explore more?',
                choices: [
                  { id: 'choice_close_1', label: 'Back to exploring', action: 'close' },
                ],
              },
            },
            {
              id: 'choice_study',
              label: 'Ask about study tips (+CGPA, +Attendance)',
              effects: { cgpa: 0.1, attendance: 2 },
              next: {
                speakerId: 'ajitha',
                speaker: 'Ajitha',
                role: 'Campus Guide',
                text: 'Keep checking the Library and AI & DS block! You got this.',
                choices: [
                  { id: 'choice_close_2', label: 'Got it, thanks!', action: 'close' },
                ],
              },
            },
          ],
        },
      },
      {
        id: 'choice_timer',
        label: 'Start a 15-second demo timer (tests timeout & retry)',
        action: 'start_demo_timer',
        next: {
          speakerId: 'ajitha',
          speaker: 'Ajitha',
          role: 'Campus Guide',
          text: 'Timer started! Watch the HUD pill. When it hits 00:00, a non-blocking Retry prompt appears so timers never block progress.',
          choices: [
            { id: 'choice_timer_ok', label: 'Watch the countdown', action: 'close' },
            { id: 'choice_timer_cancel', label: 'Cancel timer instead', action: 'cancel_timer' },
          ],
        },
      },
      {
        id: 'choice_ping',
        label: 'Send a test message to my Phone',
        action: 'send_test_message',
        next: {
          speakerId: 'ajitha',
          speaker: 'Ajitha',
          role: 'Campus Guide',
          text: 'Sent! Check the Phone icon (or press M) to read your new message.',
          choices: [
            { id: 'choice_ping_open', label: 'Open Phone now', action: 'open_phone' },
            { id: 'choice_ping_close', label: 'Read it later', action: 'close' },
          ],
        },
      },
      {
        id: 'choice_leave',
        label: 'Just looking around campus',
        action: 'close',
      },
    ],
  };
}
