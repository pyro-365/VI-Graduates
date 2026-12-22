# VI Graduates – Level Design Document (Concept v0.1)

## High concept
A third-person, story-based adventure set in a fictional South Indian engineering college. The player explores campus, meets students and staff, follows clues and completes small environmental challenges.

## World structure
The campus is a semi-open hub. Administration and its clock tower are the central landmark. Academic buildings occupy the left and right wings. Hostel, mess, auditorium and playground are toward the north. Main gate and day-scholar bus parking anchor the south.

## Core gameplay loop
Explore → talk → investigate → solve a task → receive a clue/item/access → update journal → continue story.

## Mission types
- Conversation: speak to an NPC and choose a response.
- Investigation: inspect books, notice boards or objects.
- Fetch / delivery: carry a fictional quest item to an NPC.
- Puzzle: solve a simple pattern, sequence or navigation challenge.
- Timed event: optional; never make essential story progress depend on a harsh timer.

## Location gameplay hooks
1 Main gate: arrival and movement tutorial.
2 Administration: mission board and central hub.
3 Science & Humanities: classroom character encounter.
4 Library: research and clue search.
5 Civil: model inspection / measurement challenge.
6 Mechanical: workshop demonstration / component puzzle.
7 AI&DS: data-pattern mini-game.
8 CSE: coding-logic puzzle.
9 IT: network-routing puzzle.
10 ECE: signal-matching puzzle.
11 EEE: simplified electrical-safety / circuit-order puzzle.
12 Hostel: character conversations.
13 Mess: social interactions and optional errands.
14 Canteen: quest hub and student gathering point.
15 Auditorium: event or story climax.
16 Playground: sports side quest.
17 Bus parking: arrival / departure scene.

## Progression
Start with gate, administration, canteen and library accessible. Unlock specialist labs through missions or character introductions. Explain locked-door requirements clearly. Never gate basic navigation behind a puzzle.

## Art direction
Stylized 3D animation, warm daylight, saturated but controlled colors, clean roads, planted edges and readable silhouettes. Use the generated isometric map as a mood reference and the blueprint as a layout reference, not as measured architecture.

## Technical rules
- Reuse the same numeric IDs in all assets and scene names.
- Separate visual meshes from collision meshes.
- Use reusable prefabs for trees, benches, lamps and repeated props.
- Use a central mission-state system rather than hard-coding quest progression in each building.
- Save player position, completed missions, clues and dialogue choices.

## First playable scope
Main gate, administration, canteen, library, one department, one NPC, one complete mission, dialogue, save/load and minimap.
