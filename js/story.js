// VI Graduates — Full 4-Year Story & Mission Engine Data
// By Pegan Kanish P and Krishnan S
// Core theme: Delay then rush, phone distraction, and everything landing together.
// Every year includes a "work now or scroll" choice; delayed work piles into that year's Final mission.
// Note: Year 3 "storm" is strictly a figure of speech (academic crisis / false accusation), NOT weather.

export const SCENE_VIDEOS = {
  1: { src: './Scenes/Scene1.mp4', title: 'Scene 1 · Main Gate', subtitle: 'Year 1 Begins — Mathi' },
  2: { src: './Scenes/Scene2.mp4', title: "Scene 2 · Mathi's Friends", subtitle: 'Keerthi & Ajitha' },
  3: { src: './Scenes/Scene3.mp4', title: 'Scene 3 · Late to Class', subtitle: 'The Late Bell' },
  4: { src: './Scenes/Scene4.mp4', title: 'Scene 4 · Prink Arrives', subtitle: 'Year 2 — Lateral Entry' },
  5: { src: './Scenes/Scene5.mp4', title: "Scene 5 · Hostel Friends", subtitle: 'Gopal & Santa' },
  6: { src: './Scenes/Scene6.mp4', title: 'Scene 6 · Library Moment', subtitle: 'Year 3 — Secret Study' },
  7: { src: './Scenes/Scene7.mp4', title: 'Scene 7 · Breakup', subtitle: 'Six Months Apart' },
  8: { src: './Scenes/Scene8.mp4', title: 'Scene 8 · Project Proof', subtitle: 'Truth Clears Mathi' },
  9: { src: './Scenes/Scene9.mp4', title: 'Scene 9 · Low Phase', subtitle: 'Prink on the Stairs' },
  10: { src: './Scenes/Scene10.mp4', title: 'Scene 10 · The Offer', subtitle: 'Placement Victory!' },
  11: { src: './Scenes/Scene11.mp4', title: 'Scene 11 · Graduation', subtitle: 'All Six Meet · Ending' },
};

export const YEAR_META = {
  1: {
    year: 1,
    playableChar: 'mathi',
    title: 'Year 1 · Rules & First Friends',
    subtitle: 'Science & Humanities · Strict staff, ragging is wrong',
    startScene: 1,
    startPos: { x: 0, z: 12, yaw: 0 },
  },
  2: {
    year: 2,
    playableChar: 'prink',
    title: 'Year 2 · Lateral Entry & Gang',
    subtitle: 'Core department · Friendly staff, fests, projects & love',
    startScene: 4,
    startPos: { x: 0, z: 12, yaw: 0 },
  },
  3: {
    year: 3,
    playableChar: 'prink',
    title: 'Year 3 · Career & The Storm',
    subtitle: 'Hackathons, internship, breakup & clearing Mathi',
    startScene: null,
    startPos: { x: 0, z: 50, yaw: 0 },
  },
  4: {
    year: 4,
    playableChar: 'prink',
    title: 'Year 4 · Arrears, Drives & Graduation',
    subtitle: 'Rejections, support, 5-round Final Boss & offer',
    startScene: null,
    startPos: { x: -110, z: 188, yaw: Math.PI },
  },
};

// All 29 structured story nodes across Years 1–4 (Easy | Medium | Final | Ending).
// Target coordinates point to walkable doors/plazas next to the matching master building ID.
export const MISSIONS = [
  // ======================= YEAR 1 (MATHI) =======================
  {
    id: 'y1_e1',
    year: 1,
    tier: 'EASY',
    title: 'Find Classroom',
    shortDesc: 'Report to Science & Humanities (ID 3) and learn the strict first-year rules.',
    buildingId: 3,
    x: -78, z: 35,
    speakerId: 'mathi',
    speakerName: 'Prof. Raghavan · S&H',
    promptLabel: 'Enter S&H Classroom (Y1 Easy)',
    getDialogue: () => ({
      speakerId: 'mathi',
      speaker: 'Prof. Raghavan (S&H)',
      role: 'Year 1 · Strict Rules Briefing',
      text: 'Welcome to First Year, Mathi. Three strict rules here: no late coming, no discipline cases, and no love distractions in my block. Clear?',
      choices: [
        {
          id: 'y1_e1_c1',
          label: 'Yes sir, noted carefully (+Attendance, +CGPA)',
          effects: { attendance: 3, cgpa: 0.1 },
          completeMission: true,
        },
        {
          id: 'y1_e1_c2',
          label: 'Whisper to a benchmate and joke softly (+Friendship, -Attendance)',
          effects: { friendship: 4, attendance: -2 },
          completeMission: true,
        },
      ],
    }),
    onCompleteMessage: {
      senderId: 'ajitha',
      senderName: 'Ajitha',
      text: 'Mathi! Head to Library (ID 4) next to collect your student ID and textbooks before the queue grows!',
    },
  },
  {
    id: 'y1_e2',
    year: 1,
    tier: 'EASY',
    title: 'Collect ID & Books',
    shortDesc: 'Pick up your ID card & books at the Library (ID 4). Work now or scroll?',
    buildingId: 4,
    x: -78, z: 75,
    promptLabel: 'Collect ID & Books (Y1 Easy)',
    getDialogue: () => ({
      speakerId: 'ajitha',
      speaker: 'Library Desk · Mathi',
      role: 'Year 1 · Work Now or Scroll?',
      text: 'You have your new ID card and textbooks! You have 30 free minutes before your next class. Phone notifications are buzzing.',
      choices: [
        {
          id: 'y1_e2_work',
          label: 'Work Now: Index syllabus & skim Unit 1 (+CGPA, -Energy)',
          effects: { cgpa: 0.2, energy: -4 },
          workChoice: 'work',
          completeMission: true,
          toast: 'Worked now! Less rush at Year 1 Final.',
        },
        {
          id: 'y1_e2_scroll',
          label: 'Scroll Reels: Check meme pages for 30 min (+Energy, +Backlog!)',
          effects: { energy: 5, cgpa: -0.1 },
          workChoice: 'scroll',
          addBacklog: { year: 1, label: 'Unreviewed Unit 1 Notes (Y1)' },
          completeMission: true,
          toast: 'Delayed work piled into Y1 Semester Exam!',
        },
      ],
    }),
  },
  {
    id: 'y1_e3',
    year: 1,
    tier: 'EASY',
    title: 'Make Friends',
    shortDesc: 'Meet bold Keerthi and careful Ajitha at the Canteen (ID 14).',
    buildingId: 14,
    x: 0, z: 130,
    sceneAfter: 2,
    promptLabel: 'Meet Keerthi & Ajitha (Y1 Easy)',
    getDialogue: () => ({
      speakerId: 'keerthi',
      speaker: 'Keerthi & Ajitha',
      role: 'Year 1 · New Friends',
      text: 'Keerthi: "Hey mid-bencher! Sit with us before the tea runs out!" Ajitha: "Let us stick together through strict Year 1."',
      choices: [
        {
          id: 'y1_e3_c1',
          label: 'Laugh and share notes with both (+Friendship, +Energy)',
          effects: { friendship: 8, energy: 4 },
          completeMission: true,
        },
        {
          id: 'y1_e3_c2',
          label: 'Promise to join every campus activity (+Friendship, +Attendance)',
          effects: { friendship: 6, attendance: 2 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y1_m1',
    year: 1,
    tier: 'MEDIUM',
    title: 'Late Bell',
    shortDesc: 'Reach S&H (ID 3) before the bell! Timer is retryable if missed.',
    buildingId: 3,
    x: -78, z: 35,
    timerSeconds: 45,
    timerLabel: 'Late Bell',
    sceneAfter: 3,
    promptLabel: 'Dash into S&H Class (Y1 Medium)',
    getDialogue: () => ({
      speakerId: 'mathi',
      speaker: 'Prof. Raghavan (S&H)',
      role: 'Year 1 · Late Coming Check',
      text: 'The second bell just echoed across the corridor! Strict professors are closing the register at the door.',
      choices: [
        {
          id: 'y1_m1_c1',
          label: 'Apologize politely & take your seat (+Attendance)',
          effects: { attendance: 3, energy: -3 },
          completeMission: true,
        },
        {
          id: 'y1_m1_c2',
          label: 'Blame bus traffic nervously (-Attendance)',
          effects: { attendance: -3 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y1_m2',
    year: 1,
    tier: 'MEDIUM',
    title: 'Lab Record',
    shortDesc: 'Finish your physics/chemistry lab record at S&H (ID 3) or push it later.',
    buildingId: 3,
    x: -78, z: 35,
    promptLabel: 'Submit Lab Record (Y1 Medium)',
    getDialogue: () => ({
      speakerId: 'ajitha',
      speaker: 'Ajitha',
      role: 'Year 1 · Work Now or Scroll?',
      text: 'Lab observation sheets are due for signing. Ajitha says finish the graphs now; your phone keeps pinging in the group chat.',
      choices: [
        {
          id: 'y1_m2_work',
          label: 'Work Now: Finish lab graphs cleanly (+CGPA, -Energy)',
          effects: { cgpa: 0.25, energy: -5 },
          workChoice: 'work',
          completeMission: true,
        },
        {
          id: 'y1_m2_scroll',
          label: 'Scroll & Delay: Copy later before exam (+Energy, +Backlog!)',
          effects: { energy: 4, cgpa: -0.1 },
          workChoice: 'scroll',
          addBacklog: { year: 1, label: 'Incomplete Lab Record (Y1)' },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y1_m3',
    year: 1,
    tier: 'MEDIUM',
    title: 'Handle Seniors',
    shortDesc: 'Seniors block the courtyard near Admin (ID 2). Ragging is wrong — stand up safely.',
    buildingId: 2,
    x: 0, z: 50,
    promptLabel: 'Confront Seniors (Y1 Medium)',
    getDialogue: () => ({
      speakerId: 'keerthi',
      speaker: 'Seniors · Courtyard',
      role: 'Year 1 · Anti-Ragging Choice',
      text: 'A group of seniors tries to intimidate Mathi and demand silly introductions. Keerthi glares: "This is ragging, and it is wrong. We can report them right now."',
      choices: [
        {
          id: 'y1_m3_report',
          label: 'Report them to Admin / Anti-Ragging Cell (Recommended · +Attendance, +Friendship)',
          effects: { attendance: 3, friendship: 6, energy: -2 },
          completeMission: true,
          next: {
            speakerId: 'ajitha',
            speaker: 'Ajitha & Keerthi',
            role: 'Safe Resolution',
            text: 'Admin stepped in immediately and issued a strict warning. Ragging is never okay — reporting protected the whole batch!',
            choices: [{ id: 'y1_m3_ok', label: 'Head to Semester Exam Prep', completeMission: true }],
          },
        },
        {
          id: 'y1_m3_firm',
          label: 'Refuse firmly and walk straight to faculty with friends (+Friendship)',
          effects: { friendship: 5, energy: -2 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y1_f1',
    year: 1,
    tier: 'FINAL',
    title: 'Y1 Semester Exam',
    shortDesc: 'Take your first semester exam at Admin (ID 2). Attendance & backlog count!',
    buildingId: 2,
    x: 0, z: 52,
    promptLabel: 'Start Y1 Semester Exam (Final)',
    getDialogue: (state) => {
      const backlog = state.story.backlog.filter((b) => b.year === 1);
      const attOk = state.meters.attendance >= 75;
      const backlogText = backlog.length
        ? `Delayed tasks piling up right now (${backlog.length}): ${backlog.map((b) => b.label).join(', ')}.`
        : 'Zero backlog! Studying early made today calm and manageable.';
      return {
        speakerId: 'mathi',
        speaker: 'Exam Hall · Year 1 Final',
        role: `Attendance: ${Math.round(state.meters.attendance)}% (${attOk ? 'Eligible' : 'Low warning'})`,
        text: `${backlogText} Final question: How do you handle the toughest paper?`,
        choices: [
          {
            id: 'y1_f1_calm',
            label: backlog.length
              ? 'Power through the backlog rush carefully (-Energy, +CGPA)'
              : 'Write clean structured answers (+CGPA)',
            effects: {
              cgpa: backlog.length ? 0.15 : 0.35,
              energy: backlog.length ? -12 : -4,
              attendance: attOk ? 2 : -4,
            },
            advanceYear: 2,
            toast: 'Year 1 Complete! Switching to Prink (Year 2)...',
          },
          {
            id: 'y1_f1_review',
            label: 'Double-check every formula & presentation (+CGPA, -Energy)',
            effects: {
              cgpa: backlog.length ? 0.1 : 0.3,
              energy: backlog.length ? -14 : -6,
            },
            advanceYear: 2,
            toast: 'Year 1 Complete! Switching to Prink (Year 2)...',
          },
        ],
      };
    },
  },

  // ======================= YEAR 2 (PRINK) =======================
  {
    id: 'y2_e1',
    year: 2,
    tier: 'EASY',
    title: 'Set Up Hostel Room',
    shortDesc: 'Settle into Boys\' Hostel (ID 12) as a Year 2 lateral-entry student.',
    buildingId: 12,
    x: -120, z: 190,
    promptLabel: 'Set Up Hostel Room (Y2 Easy)',
    getDialogue: () => ({
      speakerId: 'prink',
      speaker: 'Prink',
      role: 'Year 2 · Lateral Entry',
      text: 'Fresh bed, new desk, big campus. Joining directly in Year 2 feels intimidating — time to unpack and meet the wing.',
      choices: [
        {
          id: 'y2_e1_c1',
          label: 'Unpack neatly & organize study desk (+Energy, +CGPA)',
          effects: { energy: 4, cgpa: 0.1 },
          completeMission: true,
        },
        {
          id: 'y2_e1_c2',
          label: 'Leave suitcase half-open & explore corridor (+Friendship)',
          effects: { friendship: 4 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y2_e2',
    year: 2,
    tier: 'EASY',
    title: 'Meet Gopal & Santa',
    shortDesc: 'Meet Gopal (hosteller) and Santa (day scholar) at the Hostel Mess (ID 13).',
    buildingId: 13,
    x: -35, z: 190,
    sceneAfter: 5,
    promptLabel: 'Meet Gopal & Santa (Y2 Easy)',
    getDialogue: () => ({
      speakerId: 'gopal',
      speaker: 'Gopal & Santa',
      role: 'Year 2 · The Boys Gang',
      text: 'Gopal: "Lateral entry? You are family now, bro!" Santa: "Do not worry — core department staff are super friendly compared to Year 1."',
      choices: [
        {
          id: 'y2_e2_c1',
          label: 'Share dinner stories & swap numbers (+Friendship, +Energy)',
          effects: { friendship: 8, energy: 5 },
          completeMission: true,
        },
        {
          id: 'y2_e2_c2',
          label: 'Ask them about department seniors & notes (+Friendship, +CGPA)',
          effects: { friendship: 6, cgpa: 0.1 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y2_e3',
    year: 2,
    tier: 'EASY',
    title: 'First Talk with Mathi',
    shortDesc: 'Visit AI & DS (ID 7). Seniors target Prink — Mathi steps in to help!',
    buildingId: 7,
    x: 78, z: 35,
    promptLabel: 'Meet Mathi at AI & DS (Y2 Easy)',
    getDialogue: () => ({
      speakerId: 'mathi',
      speaker: 'Mathi',
      role: 'Year 2 · Study Talks Begin',
      text: 'When seniors tease the new lateral-entry student outside the lab, Mathi speaks up calmly and hands Prink her neat core-subject notes. "Ignore them — come revise with us."',
      choices: [
        {
          id: 'y2_e3_c1',
          label: 'Thank her warmly & ask to study together (+Love, +Friendship)',
          effects: { love: 8, friendship: 5 },
          completeMission: true,
        },
        {
          id: 'y2_e3_c2',
          label: 'Joke about how friendly core staff are (+Love, +Energy)',
          effects: { love: 6, energy: 4 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y2_m1',
    year: 2,
    tier: 'MEDIUM',
    title: 'Catch Up Subjects',
    shortDesc: 'Bridge lateral-entry gaps at CSE (ID 8). Work now or scroll?',
    buildingId: 8,
    x: 78, z: 70,
    promptLabel: 'Catch Up Core Subjects (Y2 Medium)',
    getDialogue: () => ({
      speakerId: 'mathi',
      speaker: 'Mathi · CSE Lab',
      role: 'Year 2 · Work Now or Scroll?',
      text: 'Data structures and discrete math are moving fast. Your phone group chat is exploding with fest memes.',
      choices: [
        {
          id: 'y2_m1_work',
          label: 'Work Now: Solve practice sets with Mathi (+CGPA, +Love, -Energy)',
          effects: { cgpa: 0.25, love: 5, energy: -6 },
          workChoice: 'work',
          completeMission: true,
        },
        {
          id: 'y2_m1_scroll',
          label: 'Scroll Tonight: "I will cram before review" (+Energy, +Backlog!)',
          effects: { energy: 6, cgpa: -0.1 },
          workChoice: 'scroll',
          addBacklog: { year: 2, label: 'Missing Core Catch-up Notes (Y2)' },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y2_m2',
    year: 2,
    tier: 'MEDIUM',
    title: 'Fest Stall & Trouble',
    shortDesc: 'Run the gang stall at Canteen (ID 14). Celebrations go too far!',
    buildingId: 14,
    x: 0, z: 130,
    promptLabel: 'Manage Fest Stall (Y2 Medium)',
    getDialogue: () => ({
      speakerId: 'gopal',
      speaker: 'Gopal & Santa',
      role: 'Year 2 · Fest Chaos',
      text: 'Symposium fest day! Your stall is booming — then a fight breaks out nearby, Gopal gets caught with his girlfriend by staff, and the celebration goes too far!',
      choices: [
        {
          id: 'y2_m2_own',
          label: 'Stay calm, take responsibility & back Gopal honestly (+Friendship, -Attendance)',
          effects: { friendship: 8, attendance: -2, energy: -4 },
          completeMission: true,
        },
        {
          id: 'y2_m2_cool',
          label: 'Pull everyone aside & apologize to the friendly HOD (+Attendance, +Friendship)',
          effects: { attendance: 2, friendship: 5, love: 2 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y2_m3',
    year: 2,
    tier: 'MEDIUM',
    title: 'Paper Presentation & Juniors',
    shortDesc: 'Present at IT (ID 9) — and choose whether to rag juniors.',
    buildingId: 9,
    x: 78, z: 105,
    promptLabel: 'Symposium & Junior Choice (Y2 Medium)',
    getDialogue: () => ({
      speakerId: 'santa',
      speaker: 'Santa · IT Corridor',
      role: 'Year 2 · Character Choice',
      text: 'Before your paper presentation, two older friends dare Prink to rag a nervous first-year junior — just like seniors targeted him last year.',
      choices: [
        {
          id: 'y2_m3_protect',
          label: 'Refuse ragging & help the junior find their room (+Friendship, +Love, +Attendance)',
          effects: { friendship: 6, love: 6, attendance: 3 },
          completeMission: true,
        },
        {
          id: 'y2_m3_stop',
          label: 'Tell the group ragging is wrong & focus on the paper (+CGPA, +Attendance)',
          effects: { cgpa: 0.15, attendance: 3, friendship: 2 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y2_f1',
    year: 2,
    tier: 'FINAL',
    title: 'Y2 Project Review',
    shortDesc: 'Defend your gang project before friendly core staff at AI & DS (ID 7).',
    buildingId: 7,
    x: 78, z: 35,
    promptLabel: 'Start Y2 Project Review (Final)',
    getDialogue: (state) => {
      const backlog = state.story.backlog.filter((b) => b.year === 2);
      return {
        speakerId: 'mathi',
        speaker: 'Review Panel · AI & DS',
        role: 'Year 2 Final Review',
        text: backlog.length
          ? `Delayed tasks hit at once (${backlog.length}): ${backlog.map((b) => b.label).join(', ')}. The panel asks tough follow-ups!`
          : 'Smooth preparation! Your demo slides, code, and teamwork shine in front of the panel.',
        choices: [
          {
            id: 'y2_f1_present',
            label: backlog.length ? 'Improvise cleanly & back the team (-Energy, +CGPA)' : 'Deliver confident gang demo (+CGPA, +Love)',
            effects: {
              cgpa: backlog.length ? 0.15 : 0.35,
              love: 5,
              energy: backlog.length ? -12 : -4,
            },
            advanceYear: 3,
            toast: 'Year 2 Complete! Entering Year 3: Career & The Storm.',
          },
          {
            id: 'y2_f1_honest',
            label: 'Explain honest roadmap & lessons learned (+Friendship, +CGPA)',
            effects: { friendship: 6, cgpa: 0.2, energy: -6 },
            advanceYear: 3,
            toast: 'Year 2 Complete! Entering Year 3: Career & The Storm.',
          },
        ],
      };
    },
  },

  // ======================= YEAR 3 (PRINK) =======================
  {
    id: 'y3_e1',
    year: 3,
    tier: 'EASY',
    title: 'Form Hackathon Team',
    shortDesc: 'Gather all six friends at CSE (ID 8) to lock in a hackathon squad.',
    buildingId: 8,
    x: 78, z: 70,
    promptLabel: 'Form Hackathon Team (Y3 Easy)',
    getDialogue: () => ({
      speakerId: 'keerthi',
      speaker: 'The Six Friends · CSE',
      role: 'Year 3 · Career Push',
      text: 'Placements are next year! Keerthi pitches an ambitious hackathon project, and Ajitha maps out milestones.',
      choices: [
        {
          id: 'y3_e1_c1',
          label: 'Take lead on architecture & coding (+CGPA, +Friendship)',
          effects: { cgpa: 0.2, friendship: 6 },
          completeMission: true,
        },
        {
          id: 'y3_e1_c2',
          label: 'Split roles fairly across all six (+Friendship, +Love)',
          effects: { friendship: 8, love: 4 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y3_e2',
    year: 3,
    tier: 'EASY',
    title: 'Meet Unseen in Library',
    shortDesc: 'Sneak a quiet study moment with Mathi at the Library (ID 4).',
    buildingId: 4,
    x: -78, z: 75,
    sceneAfter: 6,
    promptLabel: 'Meet Mathi in Library (Y3 Easy)',
    getDialogue: () => ({
      speakerId: 'mathi',
      speaker: 'Mathi',
      role: 'Year 3 · Secret Moment',
      text: 'Behind the quiet reference shelves, Mathi smiles softly: "Half the gang is busy at the canteen — finally a peaceful minute for us."',
      choices: [
        {
          id: 'y3_e2_c1',
          label: 'Promise to support each other through final year (+Love, +Energy)',
          effects: { love: 10, energy: 4 },
          completeMission: true,
        },
        {
          id: 'y3_e2_c2',
          label: 'Share handwritten placement notes (+Love, +CGPA)',
          effects: { love: 8, cgpa: 0.15 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y3_e3',
    year: 3,
    tier: 'EASY',
    title: 'Self-Introduction',
    shortDesc: 'Practice communication & body language at ECE (ID 10).',
    buildingId: 10,
    x: 78, z: 140,
    promptLabel: 'Communication Workshop (Y3 Easy)',
    getDialogue: () => ({
      speakerId: 'ajitha',
      speaker: 'Ajitha · Soft Skills Lab',
      role: 'Year 3 · Body Language',
      text: 'Mock panel time! Eye contact, posture, and a crisp 45-second intro matter as much as code.',
      choices: [
        {
          id: 'y3_e3_c1',
          label: 'Stand tall, smile, speak clearly (+CGPA, +Energy)',
          effects: { cgpa: 0.15, energy: 2 },
          completeMission: true,
        },
        {
          id: 'y3_e3_c2',
          label: 'Rush awkwardly staring at notes (-Energy)',
          effects: { energy: -4 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y3_m1',
    year: 3,
    tier: 'MEDIUM',
    title: 'Lead an Event',
    shortDesc: 'Coordinate the tech event at Auditorium (ID 15). Work now or scroll?',
    buildingId: 15,
    x: 65, z: 190,
    promptLabel: 'Lead Auditorium Event (Y3 Medium)',
    getDialogue: () => ({
      speakerId: 'santa',
      speaker: 'Santa · Auditorium Stage',
      role: 'Year 3 · Work Now or Scroll?',
      text: 'Stage schedule, speaker mics, and internship report are all open on your laptop. Social media is tempting.',
      choices: [
        {
          id: 'y3_m1_work',
          label: 'Work Now: Lock the checklist & internship log (+CGPA, +Friendship, -Energy)',
          effects: { cgpa: 0.25, friendship: 5, energy: -6 },
          workChoice: 'work',
          completeMission: true,
        },
        {
          id: 'y3_m1_scroll',
          label: 'Scroll Feed: "I will handle it when crisis hits" (+Energy, +Backlog!)',
          effects: { energy: 5 },
          workChoice: 'scroll',
          addBacklog: { year: 3, label: 'Unlogged Internship Evidence (Y3)' },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y3_m2',
    year: 3,
    tier: 'MEDIUM',
    title: 'Internship Task',
    shortDesc: 'Submit your internship sprint module at IT (ID 9). Retryable timer!',
    buildingId: 9,
    x: 78, z: 105,
    timerSeconds: 50,
    timerLabel: 'Internship Deadline',
    promptLabel: 'Submit Internship Sprint (Y3 Medium)',
    getDialogue: () => ({
      speakerId: 'prink',
      speaker: 'Mentor Call · IT Lab',
      role: 'Year 3 · Internship Milestone',
      text: 'Your mentor reviews your API demo and documentation. Clean commits win praise!',
      choices: [
        {
          id: 'y3_m2_c1',
          label: 'Ship tested module & document cleanly (+CGPA, -Energy)',
          effects: { cgpa: 0.25, energy: -5 },
          completeMission: true,
        },
        {
          id: 'y3_m2_c2',
          label: 'Ask mentor for honest feedback to improve (+CGPA, +Friendship)',
          effects: { cgpa: 0.15, friendship: 4 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y3_m3',
    year: 3,
    tier: 'MEDIUM',
    title: 'Misunderstanding & Breakup',
    shortDesc: 'Find clues at the Canteen (ID 14) as rumors spark a 6-month breakup.',
    buildingId: 14,
    x: 0, z: 130,
    sceneAfter: 7,
    promptLabel: 'Investigate Rumors (Y3 Medium)',
    getDialogue: () => ({
      speakerId: 'mathi',
      speaker: 'Mathi · Canteen Corner',
      role: 'Year 3 · The Misunderstanding',
      text: 'Half-truths and screenshots spiral out of control. Hurt and exhausted, Mathi steps back: "We need space." Six painful months of silence begin...',
      choices: [
        {
          id: 'y3_m3_c1',
          label: 'Respect her space, hold onto truth & keep searching clues (-Love, +Friendship)',
          effects: { love: -14, friendship: 4, energy: -6 },
          completeMission: true,
        },
        {
          id: 'y3_m3_c2',
          label: 'Lean on Gopal & Santa while checking timestamps (-Love, -Energy)',
          effects: { love: -12, friendship: 6, energy: -4 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y3_f1',
    year: 3,
    tier: 'FINAL',
    title: 'Save Mathi (Collect Proof)',
    shortDesc: 'The "storm" (academic crisis, NOT weather): prove Mathi did NOT copy her project at AI & DS (ID 7)!',
    buildingId: 7,
    x: 78, z: 35,
    sceneAfter: 8,
    promptLabel: 'Present Project Proof (Y3 Final)',
    getDialogue: (state) => {
      const backlog = state.story.backlog.filter((b) => b.year === 3);
      return {
        speakerId: 'ajitha',
        speaker: 'Panel · AI & DS',
        role: 'Year 3 Final · Clear Mathi',
        text: backlog.length
          ? `Mathi is falsely accused of copying her project! Your delayed tasks (${backlog.length}: ${backlog.map((b) => b.label).join(', ')}) force extra timestamp checks.`
          : 'You kept every draft commit, library register scan, and git timestamp! Present the proof to clear Mathi.',
        choices: [
          {
            id: 'y3_f1_prove',
            label: 'Show git history + draft timestamps + witness log (+Love, +CGPA, +Friendship)',
            effects: {
              love: 22,
              cgpa: 0.3,
              friendship: 8,
              energy: backlog.length ? -10 : -3,
            },
            advanceYear: 4,
            toast: 'Mathi cleared! Love restarts. Welcome to Year 4!',
          },
          {
            id: 'y3_f1_apology',
            label: 'Clear her name AND apologize for the 6-month silence (+Love, +Friendship)',
            effects: {
              love: 25,
              friendship: 10,
              cgpa: 0.2,
              energy: backlog.length ? -10 : -3,
            },
            advanceYear: 4,
            toast: 'Truth won & love restarted! Welcome to Year 4!',
          },
        ],
      };
    },
  },

  // ======================= YEAR 4 (PRINK) =======================
  {
    id: 'y4_e1',
    year: 4,
    tier: 'EASY',
    title: 'Build Resume',
    shortDesc: 'Finalize your resume at AI & DS (ID 7). Work now or scroll?',
    buildingId: 7,
    x: 78, z: 35,
    promptLabel: 'Polish Resume (Y4 Easy)',
    getDialogue: () => ({
      speakerId: 'ajitha',
      speaker: 'Ajitha · Placement Prep',
      role: 'Year 4 · Work Now or Scroll?',
      text: 'Pool drives open soon! Quantify your project impact and verify every bullet point — or scroll distraction videos.',
      choices: [
        {
          id: 'y4_e1_work',
          label: 'Work Now: Polish resume & mock aptitude set (+CGPA, -Energy)',
          effects: { cgpa: 0.2, energy: -5 },
          workChoice: 'work',
          completeMission: true,
        },
        {
          id: 'y4_e1_scroll',
          label: 'Scroll Tonight: "I will prep the night before HR" (+Energy, +Backlog!)',
          effects: { energy: 5 },
          workChoice: 'scroll',
          addBacklog: { year: 4, label: 'Unpolished Resume & Aptitude Gap (Y4)' },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y4_e2',
    year: 4,
    tier: 'EASY',
    title: 'Dress for Drives',
    shortDesc: 'Get your formal attire & confidence ready at Boys\' Hostel (ID 12).',
    buildingId: 12,
    x: -120, z: 190,
    promptLabel: 'Prepare Formal Attire (Y4 Easy)',
    getDialogue: () => ({
      speakerId: 'gopal',
      speaker: 'Gopal · Hostel Room',
      role: 'Year 4 · Placement Morning',
      text: 'Crisp shirt, polished shoes, extra copies of your resume folder. Gopal grins: "You actually look like an engineer today!"',
      choices: [
        {
          id: 'y4_e2_c1',
          label: 'Double-check folder & extra photos (+Attendance, +Energy)',
          effects: { attendance: 2, energy: 4 },
          completeMission: true,
        },
        {
          id: 'y4_e2_c2',
          label: 'Help Gopal tie his tie too (+Friendship)',
          effects: { friendship: 6 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y4_e3',
    year: 4,
    tier: 'EASY',
    title: 'Track Drive Notices',
    shortDesc: 'Read the pool drive notice board at Admin (ID 2).',
    buildingId: 2,
    x: 0, z: 52,
    promptLabel: 'Check Drive Board (Y4 Easy)',
    getDialogue: () => ({
      speakerId: 'santa',
      speaker: 'Santa · Notice Board',
      role: 'Year 4 · Drive Shortlist',
      text: 'Three pool drives clash this week! Tracking eligibility, dates, and arrears keeps you from missing an interview.',
      choices: [
        {
          id: 'y4_e3_c1',
          label: 'Log every date on your Phone (+CGPA, +Attendance)',
          effects: { cgpa: 0.1, attendance: 2 },
          completeMission: true,
        },
        {
          id: 'y4_e3_c2',
          label: 'Share the schedule with the whole gang (+Friendship)',
          effects: { friendship: 6 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y4_m1',
    year: 4,
    tier: 'MEDIUM',
    title: 'Clear Arrears',
    shortDesc: 'Clear your pending arrear exam at Civil Block (ID 5).',
    buildingId: 5,
    x: -78, z: 115,
    promptLabel: 'Take Arrear Exam (Y4 Medium)',
    getDialogue: () => ({
      speakerId: 'prink',
      speaker: 'Arrear Exam · Final Chance',
      role: 'Year 4 · Eligibility Gate',
      text: 'Clearing pending arrears unlocks top placement drives. You breathe deep, focus on fundamentals, and start writing.',
      choices: [
        {
          id: 'y4_m1_c1',
          label: 'Solve core problems step-by-step (+CGPA, -Energy)',
          effects: { cgpa: 0.3, energy: -7 },
          completeMission: true,
        },
        {
          id: 'y4_m1_c2',
          label: 'Finish cleanly & walk out relieved (+CGPA, +Energy)',
          effects: { cgpa: 0.25, energy: 2 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y4_m2',
    year: 4,
    tier: 'MEDIUM',
    title: 'Certification',
    shortDesc: 'Complete your technical certification assessment at EEE (ID 11).',
    buildingId: 11,
    x: 78, z: 175,
    promptLabel: 'Complete Certification (Y4 Medium)',
    getDialogue: () => ({
      speakerId: 'mathi',
      speaker: 'Assessment Lab · EEE',
      role: 'Year 4 · Skill Badge',
      text: 'Adding a verified cloud/data certification makes your resume stand out from hundreds of applicants.',
      choices: [
        {
          id: 'y4_m2_c1',
          label: 'Ace the practical lab module (+CGPA, -Energy)',
          effects: { cgpa: 0.25, energy: -4 },
          completeMission: true,
        },
        {
          id: 'y4_m2_c2',
          label: 'Review mistakes immediately to lock concepts (+CGPA)',
          effects: { cgpa: 0.2 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y4_m3',
    year: 4,
    tier: 'MEDIUM',
    title: 'Recover After Rejection',
    shortDesc: 'Rejections sting. Meet your friends & Mathi at Playground (ID 16).',
    buildingId: 16,
    x: 121, z: 196,
    sceneAfter: 9,
    promptLabel: 'Meet Gang After Rejections (Y4 Medium)',
    getDialogue: () => ({
      speakerId: 'mathi',
      speaker: 'Mathi & The Gang',
      role: 'Year 4 · Low Phase',
      text: 'After rejection emails pile up, Prink sits low on the stairs. Mathi, Gopal, Santa, Keerthi, and Ajitha sit right beside him: "One rejection does not define four years. We are walking into the final drive together."',
      choices: [
        {
          id: 'y4_m3_c1',
          label: 'Open up honestly & reset your mindset (+Energy, +Friendship, +Love)',
          effects: { energy: 22, friendship: 10, love: 10 },
          completeMission: true,
        },
        {
          id: 'y4_m3_c2',
          label: 'Promise to give the Final Boss everything you have (+Energy, +CGPA)',
          effects: { energy: 18, cgpa: 0.15, love: 8 },
          completeMission: true,
        },
      ],
    }),
  },
  {
    id: 'y4_f1',
    year: 4,
    tier: 'FINAL',
    title: 'Final Boss · Placement Drive',
    shortDesc: '5-round gauntlet at Auditorium (ID 15): Aptitude, Coding, GD, Technical, HR!',
    buildingId: 15,
    x: 65, z: 190,
    sceneAfter: 10,
    promptLabel: 'Enter Final Boss Drive (Y4 Boss)',
    getDialogue: (state) => {
      const backlog = state.story.backlog.filter((b) => b.year === 4);
      const hr = {
        speakerId: 'prink',
        speaker: 'Round 5 / 5 · HR Interview',
        role: 'Final Boss · Offer Decision',
        text: 'HR smiles: "Tell us why failure and delays did not stop you from sitting in this chair today."',
        choices: [
          {
            id: 'boss_hr_1',
            label: 'Share how you fixed delay-then-rush habits & leaned on teamwork (+CGPA, +Love)',
            effects: { cgpa: 0.35, love: 8, friendship: 6 },
            completeMission: true,
            toast: 'OFFER RECEIVED! Head to Graduation Day!',
          },
          {
            id: 'boss_hr_2',
            label: 'Highlight consistency, honesty & growth across all 4 years (+CGPA, +Energy)',
            effects: { cgpa: 0.3, energy: 10 },
            completeMission: true,
            toast: 'OFFER RECEIVED! Head to Graduation Day!',
          },
        ],
      };
      const tech = {
        speakerId: 'prink',
        speaker: 'Round 4 / 5 · Technical',
        role: 'Final Boss · Deep Dive',
        text: 'The interviewer points at your Year 3 project. "How did you verify data integrity and handle errors?"',
        choices: [
          { id: 'boss_tech_1', label: 'Walk through real logs, tests & edge cases', effects: { cgpa: 0.1 }, next: hr },
          { id: 'boss_tech_2', label: 'Explain system design trade-offs clearly', effects: { cgpa: 0.1 }, next: hr },
        ],
      };
      const gd = {
        speakerId: 'keerthi',
        speaker: 'Round 3 / 5 · Group Discussion',
        role: 'Final Boss · Communication',
        text: 'Everyone talks over each other about "Phone Distraction vs Productivity".',
        choices: [
          { id: 'boss_gd_1', label: 'Summarize both sides calmly and propose solutions', effects: { friendship: 4 }, next: tech },
          { id: 'boss_gd_2', label: 'Invite quieter members in and steer back to facts', effects: { friendship: 5 }, next: tech },
        ],
      };
      const coding = {
        speakerId: 'ajitha',
        speaker: 'Round 2 / 5 · Coding',
        role: 'Final Boss · Algorithms',
        text: 'Solve a deadline-scheduling problem on the whiteboard.',
        choices: [
          { id: 'boss_code_1', label: 'Sort by earliest deadline & explain O(n log n)', effects: { cgpa: 0.1 }, next: gd },
          { id: 'boss_code_2', label: 'Write clean pseudocode then trace edge cases', effects: { cgpa: 0.1 }, next: gd },
        ],
      };
      return {
        speakerId: 'prink',
        speaker: 'Round 1 / 5 · Aptitude',
        role: backlog.length ? `Final Boss · ${backlog.length} Backlog Penalty` : 'Final Boss · Prepared!',
        text: backlog.length
          ? `Your delayed task (${backlog.map((b) => b.label).join(', ')}) makes Round 1 intense — breathe and focus!`
          : 'You are calm and prepared! If a train leaves at 8:30 AM and you stop scrolling 20 min early, you arrive with confidence.',
        choices: [
          { id: 'boss_apt_1', label: 'Solve ratio & speed equation carefully', effects: { energy: backlog.length ? -8 : -3 }, next: coding },
          { id: 'boss_apt_2', label: 'Eliminate wrong options logically first', effects: { energy: backlog.length ? -8 : -3 }, next: coding },
        ],
      };
    },
  },

  // ======================= ENDING =======================
  {
    id: 'ending_graduation',
    year: 4,
    tier: 'FINAL',
    title: 'Graduation Day',
    shortDesc: 'All six meet in the Admin Courtyard (ID 2) with both families!',
    buildingId: 2,
    x: 0, z: 46,
    sceneAfter: 11,
    isEnding: true,
    promptLabel: 'Celebrate Graduation (Ending)',
    getDialogue: () => ({
      speakerId: 'mathi',
      speaker: 'All Six Graduates & Parents',
      role: 'Ending · Graduation Day',
      text: 'Caps in the air beside the Clock Tower! Mathi, Keerthi, Ajitha, Prink, Gopal, and Santa reunite. Mathi smiles and introduces Prink to her parents — with his parents standing proudly beside him.',
      choices: [
        {
          id: 'ending_celebrate',
          label: 'Throw graduation caps & watch the finale!',
          effects: { love: 10, friendship: 10, energy: 15 },
          completeEnding: true,
        },
      ],
    }),
  },
];

export function getMissionByIndex(index) {
  if (index < 0 || index >= MISSIONS.length) return null;
  return MISSIONS[index];
}

export function getFirstMissionIndexForYear(year) {
  const idx = MISSIONS.findIndex((m) => m.year === year);
  return idx >= 0 ? idx : 0;
}
