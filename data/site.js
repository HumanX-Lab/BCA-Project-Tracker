// HAND-EDITED project data. This is the file to update as the project moves.
// Dates and task text come from data/plan.js (generated from the plan source).
window.BCA_SITE = {
  title: 'BCA workcell',
  subtitle: 'Automated cell-culture workcell: robot arm, incubator, Opentrons Flex, cell imager and one host that checks every step.',
  updated: '2026-12-10',

  // Real calendar dates of the two day counters. null = not started yet.
  // d1 = first day of purchasing (day D1). a1 = day the arm arrived (day A1). daysOff = working days not counted (holidays), 'YYYY-MM-DD'.
  clock: { d1: null, a1: null, daysOff: [] },

  // Task / milestone status. Keys are timeline IDs (M6, M6.2 ...).
  // state: 'planned' | 'active' | 'partial' | 'done' | 'risk' | 'blocked'.  Anything not listed is shown as 'planned'.
  // note: one short line (what is left, or what it is waiting for).  date: day the state was set.
  // A milestone with no entry takes its state from its tasks (all done = done).
  status: {
    // 'M1.2': { state: 'done', date: '2026-12-14' },
    // 'M4.1': { state: 'partial', note: 'Bracket printed, design not frozen', date: '2026-12-15' },
    // 'M3.1': { state: 'blocked', note: 'Waiting for the EHS form', date: '2026-12-15' },
  },

  // Daily updates, newest first. type: 'done' | 'partial' | 'active' | 'blocked' | 'risk' | 'news'.  id is optional.
  updates: [
    { date: '2026-12-10', items: [
      { type: 'news', text: 'Timeline v9 is on the tracker: three stages, twelve weeks, counted in working days.' },
    ] },
  ],

  // What each milestone will look like when it is reached. video = key in videos below (simulation preview).
  milestones: {
    M6: { looks: 'The host opens, holds and closes the real incubator outer door. Door state is read from a sensor, and the door still seals.' },
    M7: { looks: 'The full BCA protocol runs on the V6 simulation through every check. It is a first release; stage 3 improves it on the real hardware.', video: 's01' },
    M8: { looks: 'Table, base plate, camera brackets and tags are in place, and the readiness review is passed by deliverables.' },
    M9: { looks: 'The arm is mounted, the e-stop works, the arm is calibrated and every station is taught.' },
    M10: { looks: 'The real arm picks a plate from one open station and places it on another, repeatedly, then rocks a liquid-filled plate without spilling.', video: 's05' },
    M11: { looks: 'AOD opens the outer door, the arm opens the inner door, puts a plate on the shelf and takes it back.', video: 's01' },
    M12: { looks: 'The Flex runs our protocol from the host, the imager is driven from the host, and the arm moves a plate between incubator, Flex and imager, one leg at a time.', video: 's06c' },
    M16: { looks: 'A lab member runs the protocol from the guide on empty plates and cell-free liquid. The system follows the protocol with QC/GATE.' },
  },

  // Workcell parts. state: 'in-lab' | 'to-order' | 'to-build' | 'in-progress' | 'to-confirm'
  // spot = position on the concept image, in percent (x from left, y from top).
  parts: [
    { id: 'arm', name: 'Robot arm and gripper', state: 'to-order', spot: [38, 52],
      role: 'Moves plates between stations, opens the incubator inner door and the Flex door, rocks plates.',
      detail: 'UFACTORY xArm 7 with control box, 6-axis force/torque sensor, Robotiq 2F-140 gripper with custom fingers.',
      plan: 'Ordered on day D1 (M1). Stage 2 starts the day it arrives (A1): set up and calibrated in the first week (M9).' },
    { id: 'incubator', name: 'Incubator', state: 'in-lab', spot: [23, 38],
      role: 'Holds the plates between protocol steps.',
      detail: 'Existing lab incubator with an outer door and an inner glass door.',
      plan: 'Incubator-modification request submitted with the safety plan in week 1 (M3).' },
    { id: 'aod', name: 'AOD: outer-door actuator', state: 'to-build', spot: [33, 22],
      role: 'Opens, holds and closes the incubator outer door on host command.',
      detail: 'Feedback linear actuator on an aluminium frame, motor controller, absolute encoder for the door angle, microcontroller.',
      plan: 'Parts ordered on day D1 and prepared in week 1 (M4). Built and qualified on the incubator in weeks 2 and 3 (M6, day D15).' },
    { id: 'flex', name: 'Opentrons Flex', state: 'to-order', spot: [57, 50],
      role: 'Does the liquid steps: remove medium, wash, add reagent, mix.',
      detail: 'Liquid handler with its own protocol script, labware definitions and deck map. The host starts the recipe and reads status.',
      plan: 'Arrival date to be confirmed. Needed by day A16: programmed and integrated in weeks 4 and 5 of stage 2 (M12).' },
    { id: 'imager', name: 'Cell imager', state: 'to-order', spot: [12, 72],
      role: 'Takes the images used for QC (for example confluence and detachment).',
      detail: 'Plate imager loaded by the arm. The model and its remote-control interface are to be confirmed.',
      plan: 'Model and interface decided in week 1 (M2). Expected to be plug and play; needed by day A23 (M12).' },
    { id: 'host', name: 'Host PC and software', state: 'in-progress', spot: [86, 38],
      role: 'Reads the protocol, commands each device, checks every step and stops safely on a fault.',
      detail: 'Coordinator, protocol sequencer, state and custody ledger, GATE/QC, one adapter per device. Reuses the V6 simulation stack.',
      plan: 'Software V1 released on the V6 simulation at the end of stage 1 (M7, day D20). Software V2 at the start of stage 3 (M13).' },
    { id: 'vision', name: 'Cameras and tags', state: 'to-order', spot: null,
      role: 'Measure where the plate, lid and doors are before and after each step.',
      detail: 'Wrist depth camera, fixed global-shutter camera on a post, printed fiducial tags on stations and fixtures.',
      plan: 'Ordered with the arm. Brackets and tags installed in week 4 of stage 1 (M8).' },
    { id: 'fixtures', name: 'Nests, fingers and mounts', state: 'to-build', spot: null,
      role: 'Hold plates repeatably at each station and let the gripper hold a plate without deforming it.',
      detail: '3D-printed plate nests, gripper fingers, tag and camera mounts, taken from the simulation CAD.',
      plan: 'Designed and printed in week 1 (M5).' },
    { id: 'site', name: 'Table and base plate', state: 'to-build', spot: null,
      role: 'Rigid mounting for the arm and fixed positions for every station.',
      detail: 'Table, robot base plate, e-stop, power and network.',
      plan: 'Built in week 4 of stage 1. Site ready for the arm on day D20 (M8).' },
  ],

  // Simulation summary: what V6 covers, its limits, and what V6 r1 will add. Keep it at the level a PI reads.
  sim: {
    asOf: '2026-12-10',
    note: 'V6 is still running, so this list changes. Simulation results are development evidence, not hardware results and not acceptance evidence.',
    covers: [
      { t: 'Full protocol: 107 steps in 8 parts', d: 'The whole BCA protocol is written as 107 steps and split into 8 parts that run under the same host software that will drive the real arm.' },
      { t: 'Incubator doors and shelf access', d: 'Incubator access: the outer door and the inner door open and close, and the arm takes a plate from the shelf to the station outside.' },
      { t: 'Pick, move and place, with checks', d: 'Plate handling: pick, move and place with a check before and after every step. In the imager loading trips the plate was placed within 0.6 mm of the target.' },
      { t: 'Plate rocking', d: 'Plate rocking: pick, rock in hand, place back.' },
      { t: 'Imager loading', d: 'Imager: the arm loads the plate into the imager nest.' },
      { t: 'Flex door opening', d: 'Flex: the arm opens the Flex door. Closing it is being tested.' },
      { t: '3 of 8 parts run end to end (9 Dec)', d: 'By 9 Dec, 3 of the 8 parts ran from start to finish without stopping. The remaining parts are being run one at a time.' },
    ],
    limits: [
      { t: 'Simulation only', d: 'Simulation only. Nothing here is a result on real hardware.' },
      { t: 'No continuous 107-step run yet', d: 'The 107 steps have not been run as one continuous run yet. The parts are run separately.' },
      { t: 'One plate type only', d: 'Plate type: all transfers use one 48-well test plate. Six-well plates and lid-off handling are not shown.' },
      { t: 'Some models are assumptions', d: 'Some models are declared assumptions, not measured: the Flex door physics, the imager nest adapter, and the state inside the closed incubator.' },
      { t: 'Some checks pass conditionally', d: 'Some angle checks pass only with a small approved tolerance. These are marked as conditional and listed for V6 r1.' },
      { t: 'Door-open time above the target', d: 'Incubator door-open time was measured far above the 1 minute target at default speeds (about 580 s, 25 Nov). No time budget is approved yet.' },
      { t: 'No repeatability evidence', d: 'The simulator repeats exactly, so repeated runs do not show real-world repeatability.' },
      { t: 'No liquid, cells or real images', d: 'No liquid, no cells, and no real camera images.' },
    ],
    r1: [
      { t: 'Deferred steps (22 of 107)', d: 'The steps moved out of V6: the imager return trips and the last block of the protocol (about 22 of the 107 steps).' },
      { t: 'Flex door closing', d: 'Closing the Flex door after a plate is placed: it needs one more camera view to confirm the lid. A fixed camera in front of the Flex door is being considered.' },
      { t: 'Real calibration instead of tolerances', d: 'Replace the conditional passes with real calibration, so those checks pass without a tolerance.' },
      { t: 'Second depth measurement at the shelf', d: 'A second depth measurement when picking from the shelf, to remove a rare false stop.' },
      { t: 'One continuous 107-step run', d: 'One continuous run of all 107 steps.' },
    ],
  },

  // How the devices talk to each other (Software section). One entry per link from the host.
  // status: 'vendor' = standard interface of the purchased device; 'ours' = we build it; 'tbc' = to be confirmed.
  comm: {
    intro: 'A person can give the work in plain words to Claude. Claude asks the host through an MCP server, and the host is the only one that commands the devices. Devices never talk to each other directly: every device has one link to the host. This is what lets the host check each step before the next device moves.',
    // Commands through Claude. tool = the name of the tool on the V6 simulation MCP server.
    commands: [
      { say: 'Run the passage protocol', tool: 'v6_start_protocol', does: 'The host checks the protocol file and the current state, then starts the run and returns a task number. It refuses, with the reason, if something is missing or if another run is active.' },
      { say: 'How is it going?', tool: 'v6_status', does: 'The host reports the current protocol step, the system state, the last event and how long each door has been open.' },
      { say: 'Stop', tool: 'v6_stop', does: 'The host stops the run in a controlled way and records the reason given.' },
      { say: 'What was the result?', tool: 'v6_result', does: 'The host returns the final summary: which steps ran and the result of every check.' },
    ],
    commandRules: [
      'One run at a time: a second start is refused while a run is active.',
      'Every request carries an identity number that can be used only once, so a request cannot be replayed by mistake.',
      'Every request and every answer is written to the run record.',
      'Claude can only use these four commands. Moving one device directly is not offered.',
    ],
    rule: [
      { t: 'Command', d: 'The host sends one command with an identity number, for example "open the outer door".' },
      { t: 'Accepted', d: 'The device answers that it received the command and has started.' },
      { t: 'Status', d: 'While it works, the device reports its state. The host also reads its own sensors (cameras, force).' },
      { t: 'Done or error', d: 'The device reports the end result. No answer within the time limit counts as an error.' },
      { t: 'Check', d: 'The host runs the QC for that step. Only after a pass does it send the next command. On an error or a failed check it goes to HOLD.' },
    ],
    links: [
      { id: 'claude', name: 'Claude and the MCP server', status: 'sim', lab: ['Claude asks', 'Host answers', 'Limits'],
        link: 'A person types the request to Claude. Claude calls a fixed list of tools on the MCP server, and the MCP server passes each call to the host. The chain is: person, Claude, MCP server, host, devices.',
        sends: 'Four commands: start a protocol run (the whole protocol or a part of it), read the status, stop, read the result.',
        answers: 'Accepted or refused with the reason, progress, the result of every check, and HOLD with what needs a person.',
        fail: 'Claude cannot command a device directly and cannot skip or change a check. The host refuses a request that is not allowed in the current state. If Claude or the MCP server stops, the host keeps the system in a safe state.',
        say: ['You to Claude: "run the imaging steps for plate 1"', 'Host: accepted, task running, checks reported'] },
      { id: 'aod', name: 'AOD (outer-door actuator)', status: 'ours', link: 'Serial line over USB to the AOD microcontroller (planned)',
        sends: 'Open to an angle, hold, close, stop.', answers: 'Door angle from the encoder, moving / open / closed, fault.',
        fail: 'No answer or wrong angle: the arm is not allowed to enter the incubator.', say: ['Host: open the outer door', 'AOD: door open, angle measured'] },
      { id: 'arm', name: 'Robot arm, gripper and force sensor', status: 'vendor', link: 'Ethernet (TCP/IP) to the arm control box, through the vendor SDK. The gripper and the force/torque sensor are wired to the arm and are read through the same link.',
        sends: 'Move along a checked route, open or close the gripper, stop.', answers: 'Joint positions, gripper width and object-detected flag, force and torque at the wrist, error codes.',
        fail: 'Arm error or unexpected force: motion stops at once and the host goes to HOLD. The e-stop works without the host.', say: ['Host: pick the plate from the shelf', 'Arm: done, plate held, force normal'] },
      { id: 'cam', name: 'Cameras and tags', status: 'vendor', link: 'USB to the host: one camera on the wrist, one fixed camera',
        sends: 'Start and stop the image stream.', answers: 'Images with a time stamp. The host computes where the plate, lid and doors are from the tags.',
        fail: 'Image too old or tags not visible: the result is "not verified" and the step does not continue.', say: ['Cameras: images of plate and lid', 'Host: plate position checked'] },
      { id: 'flex', name: 'Opentrons Flex', status: 'vendor', link: 'Network (Ethernet) to the Flex, through its HTTP API',
        sends: 'Load our protocol script, start a run, pause, stop.', answers: 'Run state (idle, running, finished, failed), the current step, door state, errors.',
        fail: 'Run failed or no status: the host goes to HOLD and the arm stays out of the Flex.', say: ['Host: run the rinse step', 'Flex: running ... finished'] },
      { id: 'imager', name: 'Cell imager', status: 'tbc', link: 'To be confirmed with the imager model (decision in milestone M2)',
        sends: 'Open and close the tray, read the plate.', answers: 'Ready, busy, images and the measured value (for example confluence).',
        fail: 'No image or an invalid result: the biologist review is asked for; the protocol does not continue on its own.', say: ['Host: image the plate', 'Imager: images and confluence value'] },
    ],
    notes: [
      { t: 'Why Claude goes through the host', d: 'Claude understands the request and chooses the task, but it does not drive motors. The host owns the protocol, the system state and every check, so the same safety rules apply whether a command comes from Claude, from a protocol file or from a person at the dashboard.' },
      { t: 'The incubator has no data link', d: 'Its outer door is moved by the AOD and its inner door by the arm. Door state comes from the AOD encoder and the cameras.' },
      { t: 'Same messages in simulation and on real devices', d: 'Each device has one adapter in the host with the same four actions: connect, command, status, error. The V6 simulation and the real devices use the same adapters, so a protocol tested in simulation runs unchanged on hardware.' },
      { t: 'What is still open', d: 'The exact cables, addresses and the imager interface are fixed in the device interface map during stage 1.' },
    ],
  },

  // Abbreviations. a = short form as written on the page, f = full words, d = one plain sentence.
  // Every place the short form appears on the page gets a dotted underline and shows f + d on hover.
  glossary: [
    { a: 'BCA', f: 'Biology Culture Automation', d: 'This project: a workcell that cultures and passages cells automatically.' },
    { a: 'AOD', f: 'Actuator Open Door', d: 'The motor unit we build to open, hold and close the incubator outer door on command.' },
    { a: 'QC', f: 'Quality check', d: 'A measurement taken after a step to confirm that the step really worked.' },
    { a: 'GATE', f: 'Gate check', d: 'A check that must pass before the next step is allowed to start.' },
    { a: 'HOLD', f: 'Safe stop', d: 'The system stops in a safe state and waits for a person to decide.' },
    { a: 'Host', f: 'Host PC and its software', d: 'The one computer that reads the protocol, commands every device and checks every step.' },
    { a: 'Flex', f: 'Opentrons Flex', d: 'The liquid-handling robot that removes and adds liquid in the wells.' },
    { a: 'MCP', f: 'Model Context Protocol', d: 'The standard way to give Claude a fixed list of tools. Our MCP server offers the host commands as tools.' },
    { a: 'Claude', f: 'Claude (AI assistant)', d: 'The AI assistant a person talks to in plain words. It asks the host to run tasks and reports the results.' },
    { a: 'PRD', f: 'Product requirements document', d: 'The list of target numbers the system must reach, for example door angle and placement tolerance.' },
    { a: 'EHS', f: 'Environmental Health and Safety', d: 'The campus safety office that approves the safety plan and the incubator modification.' },
    { a: 'BOM', f: 'Bill of materials', d: 'The list of parts to buy or build.' },
    { a: 'e-stop', f: 'Emergency stop', d: 'The red button that cuts robot motion immediately.' },
    { a: 'TCP', f: 'Tool centre point', d: 'The exact point at the gripper that the robot positions. It is calibrated once after mounting.' },
    { a: 'API', f: 'Application programming interface', d: 'The way one program sends commands to a device or to another program.' },
    { a: 'SDK', f: 'Software development kit', d: 'The vendor library used to control the arm from our software.' },
    { a: 'SOP', f: 'Standard operating procedure', d: 'A validated step-by-step instruction for people in the lab.' },
    { a: 'PI', f: 'Principal investigator', d: 'The head of the lab.' },
    { a: 'HEK293T', f: 'HEK293T cell line', d: 'The human cell line used in the first culture protocol.' },
    { a: 'V6', f: 'Simulation version 6', d: 'The current simulation, which runs the whole protocol with all devices together.' },
    { a: 'V6 r1', f: 'V6 revision 1', d: 'The next update of the V6 simulation, which closes the listed gaps.' },
    { a: 'D1 to D20', f: 'Stage 1 working days', d: 'Working days counted from the day purchasing starts.' },
    { a: 'A1 to A40', f: 'Stage 2 and 3 working days', d: 'Working days counted from the day the arm arrives.' },
    { a: 'M1 to M16', f: 'Milestones', d: 'The sixteen checkpoints of the plan. M1.1, M1.2 and so on are the tasks inside a milestone.' },
  ],

  // Simulation videos (V6). These are development runs in simulation, not hardware and not acceptance evidence.
  videos: {
    walk: { group: 'ideal', file: 'media/bca_workflow_walkthrough_v5_1.mp4', poster: 'assets/img/poster_walkthrough.jpg', length: '8 min 43 s', date: '2026-11-16',
      title: 'Whole workflow walkthrough (ideal case, no QC)',
      text: 'Narrated walkthrough of one culture and passage cycle in five stages: seeded culture, image and decide, rinse and detach, count and reseed, return. It assembles recorded simulation segments to explain the workflow in the ideal case, without QC stops. Some images, counts and approvals are simulated, and the plate lid is handled by an operator in this version. It is not one continuous end-to-end run.',
      relates: [] },
    qpick: { group: 'qc', file: 'media/qc_pick_report.mp4', poster: 'assets/img/poster_qc_pick.jpg', length: '5 min 17 s', date: '2026-11-24',
      title: 'PICK: QC report',
      text: 'How the host checks a plate pick with gripper feedback, camera and tags, and the wrist force sensor. Six cases: a normal pick, the lid lifts while held, tags hidden, camera data arrives late, a recovery that ends in the wrong place, and a known limit (a pulsed 9 N push). Concept evidence in simulation, not hardware qualification.',
      relates: ['M10'] },
    qmove: { group: 'qc', file: 'media/qc_move_report.mp4', poster: 'assets/img/poster_qc_move.jpg', length: '4 min 58 s', date: '2026-11-24',
      title: 'MOVE: QC report',
      text: 'What must be true before the arm continues a carry. Four cases: a normal move, a grip slip with a checked return to the shelf, tags hidden, and a servo fault where the host does not move and asks for help. One plate and one route, selected faults. Concept evidence in simulation, not hardware qualification.',
      relates: ['M10'] },
    qplace: { group: 'qc', file: 'media/qc_place_report.mp4', poster: 'assets/img/poster_qc_place.jpg', length: '4 min 37 s', date: '2026-11-25',
      title: 'PLACE: QC report',
      text: 'Release is a decision, not just a command. Five cases: a normal place, the output station shifted (the host refuses to lower), tags hidden during lowering, the plate moves after release, and a handoff that becomes invalid. A recovery never clears the original placement fault. Concept evidence in simulation, not hardware qualification.',
      relates: ['M10'] },
    qdoor: { group: 'qc', file: 'media/qc_inner_door_open_close_report.mp4', poster: 'assets/img/poster_qc_door.jpg', length: '5 min 29 s', date: '2026-11-24',
      title: 'Inner incubator door, open and close: QC report',
      text: 'The arm opens the inner door window to 90 degrees, releases, withdraws, then comes back, closes it and verifies. The video shows the checks at each step, the rules that make the host stop, and the measured stopping times (155 to 165 ms against a 200 ms limit). Recovery here means stop, hold and review. Concept evidence in simulation, not hardware validation.',
      relates: ['M11'] },
    s01: { file: 'media/v6_s01_doors_pick_move_place.mp4', poster: 'assets/img/poster_s01.jpg', length: '3 min 47 s', date: '2026-12-09',
      title: 'Doors, then pick, move and place',
      text: 'The outer door and the inner door open, then the arm takes a plate from the incubator shelf to a nest. Pick, move and place passed their concept checks. The run then stopped before the arm withdrew, because a re-observation had no measurement.',
      relates: ['M10', 'M11'] },
    s05: { file: 'media/v6_s05_rock_cycle.mp4', poster: 'assets/img/poster_s05.jpg', length: '3 min 14 s', date: '2026-12-09',
      title: 'Rock cycle: pick, rock in hand, place back',
      text: 'The arm picks the plate, rocks it and places it back. Pick, move, rock and place passed their concept checks. The run stopped at the next step on a stale gripper-status reading; the arm did not move and the plate was not disturbed.',
      relates: ['M10'] },
    s06c: { file: 'media/v6_s06c_plate_to_imager.mp4', poster: 'assets/img/poster_s06c.jpg', length: '3 min 44 s', date: '2026-12-10',
      title: 'Plate from the nest to the imager',
      text: 'The arm carries a plate from the nest outside the incubator to the imager nest and returns to park. The sequence completed. It is not counted as a pass, because some checks did not have enough evidence.',
      relates: ['M12'] },
    s08c: { file: 'media/v6_s08c_plate_to_imager_later_step.mp4', poster: 'assets/img/poster_s08c.jpg', length: '3 min 44 s', date: '2026-12-10',
      title: 'Plate to the imager, later protocol step',
      text: 'The same move from the nest to the imager, at a later step of the protocol (rows 91 to 95). The sequence completed and the arm returned to park. It is not counted as a pass, because some checks did not have enough evidence.',
      relates: ['M12'] },
    s02c: { file: 'media/v6_s02c_plate_to_imager_stopped.mp4', poster: 'assets/img/poster_s02c.jpg', length: '3 min 36 s', date: '2026-12-10',
      title: 'Plate to the imager, run stopped by a check',
      text: 'The same move at an early step of the protocol (rows 9 to 12). The arm picked, carried and placed the plate, and these passed their concept checks. The run then stopped because two measurement checks could not be decided. The handling of these checks was corrected afterwards; this run was not repeated.',
      relates: ['M12'] },
  },

  // Open items that need a decision or a confirmation.
  openItems: [
    { item: 'Purchase orders approved and sent', owner: 'PI / department', due: 'Day D5', note: 'Lead time counts from vendor acceptance, not from the request.' },
    { item: 'Owner for every task', owner: 'Owner + PI', due: 'Day D5', note: 'Decision M2.4. Stage 1 has several tasks in the same week.' },
    { item: 'PRD numbers: door angle, door-open time, placement tolerance, trial counts', owner: 'Owner + PI', due: 'Day D5', note: 'Set before any test, so that a result can be judged.' },
    { item: 'Arm ship date', owner: 'Vendor / purchasing', due: 'Day D5', note: 'Sets day A1. Stage 2 starts when the arm has arrived and stage 1 is closed.' },
    { item: 'Cell imager: model and how it is commanded', owner: 'To be assigned', due: 'Day D5', note: 'Decision M2.5. The device itself is needed by day A23.' },
    { item: 'Safety (EHS) approval and incubator modification', owner: 'To be assigned', due: 'Before day D14', note: 'Needed before the AOD is installed on the incubator (M6.6) and before powered arm motion.' },
    { item: 'Flex arrival date', owner: 'To be assigned', due: 'Before day A16', note: 'Flex programming starts on day A16 (M12.1).' },
  ],

  // Documents. Add a file to docs/ and a line here.
  documents: [
    { title: 'HEK293T culture and passaging protocol (v1.0)', file: 'docs/BCA_HEK293T_Culture_and_Passaging_Protocol_v1.pdf', kind: 'Protocol', date: '2026-11-05',
      note: 'The biology protocol the workcell follows: seed, incubate, review confluence, passage, count and reseed HEK293T cells in a 48-well plate. Review version, not a validated SOP. 4 pages.' },
    { title: 'Robot arm bill of materials (Rev 11)', file: 'docs/BOAN_V6_Robot_Arm_BOM_Rev11.xlsx', kind: 'BOM', date: '2026-12-07',
      note: 'Robot arm, force/torque sensor, gripper kit, cameras and door accessories, plus the fixtures and tags to design. Prices are budget references, not final quotations; arrival dates are to be confirmed. Excel file.' },
    { title: 'Timeline v9: three stages, twelve weeks', file: 'docs/BCA_Timeline_v9_12_weeks.html', kind: 'Plan', date: '2026-12-10',
      note: 'Stage, milestone and task table in working days, with the done-when rule for every row.' },
    { title: 'Q1 2027 handoff plan (v2)', file: 'docs/BCA_Q1_2027_Handoff_Plan_v2.pdf', kind: 'Plan', date: '2026-12-10',
      note: 'Superseded by timeline v9. Gantt, task details with deliverables and acceptance criteria, software scope, conditions and risks. 8 pages.' },
    { title: 'Concept animation (v12)', file: 'media/bca_concept_v12.mp4', kind: 'Video', date: '2026-12-10',
      note: 'Concept overview of the eight stages of the BCA workflow. 4 min 04 s. Concept simulation, playback time is not process time.' },
    { title: 'Workcell concept image', file: 'assets/img/workcell_concept.jpg', kind: 'Figure', date: '2026-11-12',
      note: 'Concept rendering of the workcell layout. Illustration only, not the final layout.' },
  ],
};
