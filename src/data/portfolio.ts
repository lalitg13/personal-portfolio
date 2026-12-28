import type { EditorialPortfolioData } from '../types';

/**
 * ============================================================================
 *  SINGLE SOURCE OF TRUTH — LALIT GUDLA PORTFOLIO
 * ============================================================================
 *  All copy, links, experience rows, projects, skills, and blog notes live here.
 *  Paste any YouTube URL (e.g. https://youtu.be/VIDEO_ID) into `youtubeUrl` on
 *  any project or blog post to display an embedded video player on its page.
 */
export const portfolio: EditorialPortfolioData = {
  profile: {
    firstName: 'Lalit',
    lastName: 'Gudla',
    fullName: 'Lalit Gudla',
    wordmarkLine1: 'LALIT',
    wordmarkLine2: 'GUDLA',
    heroEyebrow: 'FRISCO, TEXAS · CLASS OF 2028',
    heroTitleLine1: 'Electrical & Computer',
    heroTitleLine2: 'Engineering',
    greeting: "Hi, I'm Lalit",
    portraitImage: '/images/editorial-portrait.jpg',
    portraitAlt:
      'Minimal overhead studio still life of a matte-black microcontroller board and optical lens',
    tagline:
      'Aspiring Electrical & Computer Engineer | Robotics, Hardware Design & Software',
    education: 'High School Junior (Class of 2028), Rock Hill High School — Frisco, TX',
    location: 'Frisco, Texas, USA',
    email: 'gudlalalitchandra@gmail.com',
    githubUrl: 'https://github.com/lalitg13',
    githubLabel: 'github.com/lalitg13',
    linkedinUrl: 'https://www.linkedin.com/in/lalit-gudla/',
    linkedinLabel: 'linkedin.com/in/lalit-gudla',
  },

  bio: {
    headline:
      'Building hardware-software integrated systems across robotics, perception, and embedded engineering.',
    introBlurb:
      'High school junior at Rock Hill High School in Frisco, Texas — focused on robotics, control systems, and resilient software.',
    paragraphs: [
      'I am passionate about the intersection of Electrical & Computer Engineering, autonomous robotics, control systems, and software development. Rather than treating circuits and code as separate worlds, I focus on projects where physical sensors, embedded controllers, and software pipelines operate together reliably.',
      'My work spans building a waterproof LiDAR-equipped flood-detection drone, wiring competition robot electrical architectures with FRC Team 6901 (KnightFall), developing real-time computer vision perception pipelines with YOLO and SORT, and shipping native SwiftUI iOS applications secured with local Keychain encryption.',
    ],
  },

  experiencesEyebrow: 'RESEARCH & LEADERSHIP',
  experiencesTitleLine1: 'EXPERIENCES',
  experiencesTitleLine2: 'LAST FEW YEARS',
  experiencesImage: '/images/editorial-lab.jpg',
  experiencesImageAlt:
    'Editorial studio view of an electronics workbench with calipers, oscilloscope probe, and PCB',
  experiences: [
    {
      dateRange: 'Nov 2026 – Present',
      role: 'Remote High School Research Intern',
      organization: 'PAIA Lab — UTRGV',
      focus: 'Robot Perception, Computer Vision, Object Detection & Tracking',
      summary:
        'Working on robot perception pipelines for the XLeRobot platform, implementing real-time object detection and multi-object tracking using YOLO and SORT algorithms.',
      stack: ['Python', 'YOLO', 'SORT', 'PyTorch', 'XLeRobot Platform'],
    },
    {
      dateRange: 'May 2026 – Aug 2026',
      role: 'Summer Intern (AI & Edge Systems)',
      organization: 'Invences Inc.',
      focus: 'Artificial Intelligence, Edge Computing, Private 5G/6G Roadmaps',
      summary:
        'Exploring next-generation connectivity and edge-AI deployment architectures, researching how private 5G/6G networks enable low-latency autonomous systems.',
      stack: ['Artificial Intelligence', 'Edge Computing', 'Private 5G/6G'],
    },
    {
      dateRange: 'Active Subteam',
      role: 'Electrical Subteam Member',
      organization: 'FRC Team 6901 (KnightFall)',
      focus: 'Robot Electrical Systems, Wiring, Power Distribution, Debugging',
      summary:
        'Designing, wiring, and maintaining the robot power distribution board (PDP/PDH), roboRIO, motor controllers, and sensor harnesses under strict competition timelines.',
      stack: ['PDP / PDH', 'roboRIO', 'Motor Controllers', 'Sensor Harnesses'],
    },
    {
      dateRange: 'Class of 2028',
      role: 'High School Junior',
      organization: 'Rock Hill High School',
      location: 'Frisco, TX',
      focus: 'Electrical & Computer Engineering, Robotics, Software Development',
      summary:
        'Pursuing independent hardware-software builds, Python certification (PCEP™), hackathon projects, and remote university research alongside coursework.',
      stack: ['Python', 'Swift', 'Embedded Systems', '3D Printing'],
    },
    // NOTE: Add AABTech Lab (MSU Texas) here once you have exact dates and role details:
    // {
    //   dateRange: 'Month Year – Month Year',
    //   role: 'Your Role',
    //   organization: 'AABTech Lab — MSU Texas',
    //   summary: 'Add description here.',
    // },
  ],

  metricsImage: '/images/editorial-frc.jpg',
  metricsImageAlt:
    'Macro editorial view of neatly routed robotics electrical wiring harnesses and aluminum extrusion',
  metrics: [
    {
      value: '4 Systems',
      label: 'Featured Builds',
      caption:
        'Autonomous LiDAR UAV, SwiftUI iOS tracker, HackUTD RelayAid, and FRC 6901 electrical architecture.',
    },
    {
      value: '2 Labs',
      label: 'Research & Internships',
      caption:
        'PAIA Lab at UTRGV (robot perception) and Invences Inc. (AI, edge computing, private 5G/6G).',
    },
    {
      value: 'PCEP™',
      label: 'Certified',
      caption:
        'Certified Entry-Level Python Programmer credential earned alongside independent engineering builds.',
    },
    {
      value: '2028',
      label: 'Class of',
      caption:
        'High school junior at Rock Hill High School in Frisco, Texas pursuing ECE and robotics.',
    },
  ],

  awardsEyebrow: 'RECOGNITION & CREDENTIALS',
  awards: [
    'Congressional App Challenge Submission',
    'HackUTD: Zero Day — RelayAid',
    'PCEP™ Certified Python Programmer',
    'FRC Team 6901 — KnightFall',
  ],

  skills: [
    {
      label: 'Programming Languages',
      items: ['Python', 'Swift'],
    },
    {
      label: 'AI / ML & Computer Vision',
      items: ['PyTorch', 'YOLO', 'SORT (Object Tracking)'],
    },
    {
      label: 'Mobile & App Development',
      items: ['SwiftUI', 'Local Keychain Encryption', 'ClassLink API / Integration'],
    },
    {
      label: 'Robotics & Embedded Hardware',
      items: [
        'Pixhawk Autopilot',
        'ESP32 / ESP32-CAM',
        'TF-Luna LiDAR',
        'GPS Modules',
        'FRC Electrical Wiring & Power Distribution',
        '3D Printing',
      ],
    },
    {
      label: 'Tools & Workflow',
      items: ['Git', 'GitHub'],
    },
  ],

  certifications: ['PCEP™ – Certified Entry-Level Python Programmer'],

  work: {
    eyebrow: 'HARDWARE · ROBOTICS · SOFTWARE',
    title: 'Work',
    subtitle: 'Selected Work — Engineering & Software',
    indexEyebrowLine1: 'WORK',
    indexEyebrowLine2: 'LATEST PROJECTS',
  },

  projects: [
    {
      slug: 'waterproof-lidar-drone',
      title: 'Waterproof LiDAR Drone',
      fullTitle: 'Waterproof LiDAR Flood-Detection Drone',
      category: 'Hardware / Autonomous Robotics / Embedded Systems',
      recognition: 'Congressional App Challenge Submission',
      image: '/images/drone-cad-blueprint.svg',
      imageAlt:
        'Top-down CAD schematic of the waterproof LiDAR flood-detection quadcopter',
      summary:
        'Designed and built a waterproof UAV capable of surveying flood-prone areas. Integrates a Pixhawk flight controller with GPS navigation, an ESP32-CAM for visual telemetry, and a TF-Luna LiDAR sensor for real-time water-level and altitude measurements.',
      details: [
        'Architected a weather-sealed multirotor airframe tailored for surveying flood-prone terrain under challenging conditions.',
        'Integrated a Pixhawk autopilot with GPS modules to support stabilized flight control and waypoint-guided navigation.',
        'Paired an ESP32-CAM for visual telemetry with a TF-Luna LiDAR sensor to capture real-time water-level and altitude readings using Python.',
        'Submitted to the Congressional App Challenge as a hardware-software integrated emergency-survey prototype.',
      ],
      stack: ['Pixhawk Autopilot', 'GPS', 'ESP32-CAM', 'TF-Luna LiDAR', 'Python'],
      githubUrl: 'https://github.com/lalitg13',
      youtubeUrl: '',
    },
    {
      slug: 'zenith-ios-tracker',
      title: 'Zenith',
      fullTitle: 'Zenith — iOS Grade & GPA Tracker',
      category: 'Mobile App Development (iOS)',
      image: '/images/editorial-zenith.jpg',
      imageAlt:
        'Minimal studio still life of a matte-black smartphone beside a brushed ruler and linen notebook',
      summary:
        'Built a native SwiftUI iOS application designed for students to track grades and calculate GPA securely. Features ClassLink integration for seamless syncing and local iOS Keychain encryption to protect sensitive student credentials.',
      details: [
        'Developed a native SwiftUI interface centered on clear grade tracking and real-time GPA calculations for students.',
        'Integrated ClassLink support for streamlined credential sign-in and academic data synchronization.',
        'Protected sensitive student credentials locally on device using iOS Keychain encryption rather than plaintext storage.',
      ],
      stack: ['SwiftUI', 'Swift', 'iOS Keychain Encryption', 'ClassLink Integration'],
      githubUrl: 'https://github.com/lalitg13',
      youtubeUrl: '',
    },
    {
      slug: 'relayaid',
      title: 'RelayAid',
      fullTitle: 'RelayAid',
      category: 'Hackathon / Software Engineering',
      recognition: 'Built at HackUTD: Zero Day',
      image: '/images/editorial-relayaid.jpg',
      imageAlt:
        'Minimal twilight architectural photograph of signal relay towers emerging from soft mist',
      summary:
        'Developed a collaborative software solution under hackathon constraints at HackUTD: Zero Day to address real-world response and coordination challenges.',
      details: [
        'Engineered under strict hackathon time constraints during HackUTD: Zero Day.',
        'Focused on practical response and coordination workflows uniting rapid team communication with clear situational structure.',
        // EDIT NOTE: Add RelayAid's specific tech stack and GitHub/Devpost URL when ready.
      ],
      stack: ['HackUTD: Zero Day', 'Collaborative Software'],
      githubUrl: 'https://github.com/lalitg13',
      youtubeUrl: '',
    },
    {
      slug: 'frc-6901-electrical',
      title: 'FRC 6901 Electrical',
      fullTitle: 'FRC Team 6901 (KnightFall) — Electrical Architecture',
      category: 'Robotics / Electrical Engineering',
      recognition: 'FIRST Robotics Competition',
      image: '/images/editorial-frc.jpg',
      imageAlt:
        'Cleanly routed robotics power-distribution wiring harnesses clamped to dark aluminum rails',
      summary:
        'Part of the electrical subteam designing, wiring, and maintaining the competition robot power distribution board (PDP/PDH), roboRIO, motor controllers, and sensor harnesses under strict competition timelines.',
      details: [
        'Laid out, crimped, routed, and tested power distribution wiring spanning the PDP/PDH, roboRIO, and motor controllers.',
        'Built and debugged durable sensor harnesses engineered to withstand vibration and fast pit turnarounds during matches.',
        'Collaborated tightly with mechanical and software subteams to keep electrical systems serviceable under competition deadlines.',
      ],
      stack: [
        'PDP / PDH',
        'roboRIO',
        'Motor Controllers',
        'Sensor Harnesses',
        'Electrical Debugging',
      ],
      githubUrl: 'https://github.com/lalitg13',
      youtubeUrl: '',
    },
  ],

  blog: {
    title: 'Blog',
    subtitle: 'Latest Thoughts & Insights',
  },

  posts: [
    {
      slug: 'yolo-sort-xlerobot-perception',
      title: 'Building Real-Time Object Tracking with YOLO & SORT',
      date: 'Technical Note · 2026',
      readingTime: '4 min read',
      category: 'Computer Vision',
      coverImage: '/images/editorial-cv.jpg',
      coverAlt:
        'Robotic vision camera module mounted on a dark aluminum articulated wrist against a slate-green wall',
      inlineImage: '/images/editorial-lab.jpg',
      inlineAlt: 'Electronics and perception research workbench',
      intro:
        'Working with the XLeRobot platform at PAIA Lab (UTRGV) highlights why object detection alone is never enough for robotic perception: frame-by-frame bounding boxes flicker, drop out briefly during occlusion, and lack persistent identity across time.',
      sections: [
        {
          heading: 'Pairing Detection with Association',
          paragraphs: [
            'YOLO handles fast per-frame localization, proposing bounding boxes and class scores in real time. SORT (Simple Online and Realtime Tracking) complements it by assigning consistent track IDs across consecutive frames using Kalman motion prediction and Intersection-over-Union matching.',
            'Separating detection from temporal association keeps the pipeline lightweight enough to inspect, tune, and debug cleanly in Python and PyTorch.',
          ],
        },
        {
          heading: 'What Matters in Practice',
          paragraphs: [
            'Real environments introduce motion blur, lighting changes, and partial occlusions. Evaluating track stability alongside raw detector confidence makes it much clearer whether an error comes from missed detections or broken frame-to-frame matching.',
          ],
        },
      ],
      // EDIT NOTE: Replace or expand with your own benchmarks, screenshots, or a YouTube demo URL.
      conclusion:
        'Reliable robotic perception comes from treating detection and temporal tracking as complementary stages — tuning each against real motion, occlusion, and lighting rather than isolated benchmark frames.',
      youtubeUrl: '',
    },
    {
      slug: 'waterproof-lidar-flood-drone-notes',
      title: 'Integrating TF-Luna LiDAR & ESP32-CAM on a Flood-Detection UAV',
      date: 'Project Note · 2026',
      readingTime: '5 min read',
      category: 'Embedded Robotics',
      coverImage: '/images/drone-cad-blueprint.svg',
      coverAlt:
        'Top-down CAD schematic of the waterproof LiDAR flood-detection quadcopter',
      inlineImage: '/images/editorial-frc.jpg',
      inlineAlt: 'Precision braided robotics wiring harness detail',
      intro:
        'Flood surveying places an unusual set of demands on a compact drone: water exposure threatens exposed PCBs, GPS altitude drifts too much for close-range surface measurement, and operators still need live visual confirmation.',
      sections: [
        {
          heading: 'Sensor Roles & Hardware Separation',
          paragraphs: [
            'By dedicating the Pixhawk autopilot and GPS module strictly to flight stabilization and navigation, the secondary sensors remain clean and modular. The TF-Luna LiDAR handles precise distance-to-surface readings while the ESP32-CAM supplies visual telemetry.',
            'Separating mission payloads from core flight control simplifies troubleshooting and protects flight stability while iterating on Python telemetry scripts.',
          ],
        },
        {
          heading: 'Field Readiness & Weather Sealing',
          paragraphs: [
            'Designing around moisture from the start forces disciplined connector selection, enclosure layout, and wiring hygiene — habits that translate directly from drone builds to FRC robot electrical architectures.',
          ],
        },
      ],
      // EDIT NOTE: Add flight test data, wiring diagrams, or a Congressional App Challenge demo video URL.
      conclusion:
        'Building a waterproof drone reinforces a core engineering lesson: environmental constraints should shape hardware layout, power isolation, and software modularity from the very first schematic.',
      youtubeUrl: '',
    },
  ],

  photos: [
    // Curated lead frames first so the 3D gallery opens strong
    {
      id: 'quiet-before-the-whistle',
      title: 'Quiet Before the Whistle',
      caption:
        'Low-key monochrome profile of #7 framed cleanly between pure night darkness and the goalpost.',
      category: 'Monochrome',
      image: '/images/photo-01-profile-bw.jpg',
      alt: 'Low-key black-and-white side profile of soccer player number 7 at night beside a goalpost',
      exif: 'Canon EOS 90D · 50–100mm f/1.8 Art · 100mm · f/2.8 · 1/800s · ISO 4000',
    },
    {
      id: 'under-the-2027-lights',
      title: 'Under the 2027 Lights',
      caption:
        'High-contrast black-and-white dribble isolated against the glowing stadium scoreboard and night turf.',
      category: 'Monochrome',
      image: '/images/photo-02-scoreboard-bw.jpg',
      alt: 'Monochrome night soccer photograph with player dribbling below a glowing scoreboard reading 2027',
      exif: 'Canon EOS 90D · EF 70–200mm f/2.8L · 108mm · f/2.8 · 1/1600s · ISO 3200',
    },
    {
      id: 'floodlight-halo',
      title: 'Floodlight Halo',
      caption:
        'Backlit sideline portrait where harsh stadium tower glare sculpts a crisp silver rim light.',
      category: 'Monochrome',
      image: '/images/photo-03-floodlights-bw.jpg',
      alt: 'Black-and-white backlit portrait silhouette of a player looking across the field under bright stadium floodlights',
      exif: 'Canon EOS 90D · 50–100mm f/1.8 Art · 67mm · f/2.2 · 1/800s · ISO 5000',
    },
    {
      id: 'night-match-duel',
      title: 'Night Match Duel',
      caption:
        'Fast one-on-one challenge under stadium lights with crisp turf separation and scoreboard bokeh.',
      category: 'Action',
      image: '/images/photo-04-match-action.jpg',
      alt: 'Two soccer players battling for the ball at night under stadium lights with scoreboard glowing behind them',
      exif: 'Canon EOS 90D · 50–100mm f/1.8 Art · 100mm · f/2.8 · 1/800s · ISO 4000',
    },
    {
      id: 'mid-stride',
      title: 'Mid-Stride',
      caption:
        'Ground-level detail of an iridescent cleat planting hard on turf while the trailing step dissolves in motion blur.',
      category: 'Detail',
      image: '/images/photo-05-cleat-detail.jpg',
      alt: 'Low-angle close-up of an iridescent blue and chrome soccer cleat planting on green turf with slight motion blur',
      exif: 'Canon EOS 90D · 50–100mm f/1.8 Art · 50mm · f/2.2 · 1/800s · ISO 6400',
    },
    {
      id: 'concrete-study',
      title: 'Concrete Study',
      caption:
        'Front-quarter garage frame highlighting sculpted carbon aero and matte-olive paint under bay lighting.',
      category: 'Detail',
      image: '/images/photo-06-supercar.jpg',
      alt: 'Front-quarter close-up of a matte-olive supercar parked inside a concrete parking garage',
      exif: 'Canon EOS Rebel T6i · EF-S 18–135mm · 22mm · f/3.5 · 1/30s · ISO 1600',
    },
    {
      id: 'rest-in-green',
      title: 'Rest in Green',
      caption:
        'Telephoto study of a monarch butterfly settled across sunlit foliage with smooth shallow focus.',
      category: 'Detail',
      image: '/images/photo-07-butterfly.jpg',
      alt: 'Monarch butterfly resting on sunlit green leaves captured at shallow depth of field',
      exif: 'Canon EOS Rebel T6i · EF-S 18–135mm · 135mm · f/5.6 · 1/320s · ISO 100',
    },
    {
      id: 'into-the-shadow',
      title: 'Into the Shadow',
      caption:
        'Minimal dark-field back portrait letting the blue jersey number #2 emerge softly out of night blackness.',
      category: 'Portrait',
      image: '/images/photo-08-jersey-2-dark.jpg',
      alt: 'Dark low-key back portrait of soccer player wearing jersey number 2 in blue lettering',
      exif: 'Canon EOS 90D · EF 70–200mm f/2.8L · 200mm · f/2.8 · 1/1600s · ISO 3200',
    },
    {
      id: 'midfield-composure',
      title: 'Midfield Composure',
      caption:
        'Monochrome match frame capturing a tight ball touch just before a defender closes in.',
      category: 'Monochrome',
      image: '/images/photo-09-midfield-bw.jpg',
      alt: 'Black-and-white photograph of a soccer player driving forward with the ball at night',
      exif: 'Canon EOS 90D · EF 70–200mm f/2.8L · 108mm · f/2.8 · 1/1600s · ISO 3200',
    },
    {
      id: 'breakaway-grain',
      title: 'Breakaway Grain',
      caption:
        'High-ISO monochrome sprint downfield lit sharply from behind against dark stadium stands.',
      category: 'Monochrome',
      image: '/images/photo-10-sprint-bw.jpg',
      alt: 'Black-and-white rear action shot of player number 2 sprinting on turf under stadium lights',
      exif: 'Canon EOS 90D · 50–100mm f/1.8 Art · 93mm · f/2.8 · 1/800s · ISO 4000',
    },
    {
      id: 'blue-hour-focus',
      title: 'Blue Hour Focus',
      caption:
        'Tight sideline portrait framed between out-of-focus foreground shoulders under a twilight sky.',
      category: 'Portrait',
      image: '/images/photo-11-rhfc-portrait.jpg',
      alt: 'Close-up twilight portrait of a soccer player wearing a black jacket with RHFC crest',
      exif: 'Canon EOS 90D · 50–100mm f/1.8 Art · 87mm · f/2.2 · 1/800s · ISO 5000',
    },
    {
      id: 'number-two-lights',
      title: 'Looking Back',
      caption:
        'Pause along the touchline with stadium towers casting crisp edge light across #2.',
      category: 'Portrait',
      image: '/images/photo-12-number-2-lights.jpg',
      alt: 'Soccer player number 2 standing on green turf looking left beneath night stadium lights',
      exif: 'Canon EOS 90D · EF 70–200mm f/2.8L · 200mm · f/2.8 · 1/1600s · ISO 3200',
    },
    {
      id: 'dusk-drive',
      title: 'Dusk Drive',
      caption:
        'Controlling possession across midfield underneath textured pink-and-violet evening clouds.',
      category: 'Action',
      image: '/images/photo-13-twilight-dribble.jpg',
      alt: 'Soccer player dribbling the ball against a dramatic purple and blue twilight sky',
      exif: 'Canon EOS 90D · 50–100mm f/1.8 Art · 100mm · f/2.2 · 1/800s · ISO 6400',
    },
    {
      id: 'sunset-stride',
      title: 'Sunset Stride',
      caption:
        'Wide twilight stride framed against glowing stadium bleachers and fading clouds.',
      category: 'Action',
      image: '/images/photo-14-sunset-stride.jpg',
      alt: 'Player number 4 striding on turf with a colorful sunset sky behind the bleachers',
      exif: 'Canon EOS 90D · 50–100mm f/1.8 Art · 100mm · f/2.2 · 1/800s · ISO 4000',
    },
    {
      id: 'touchline-control',
      title: 'Touchline Control',
      caption:
        'Clean first-touch freeze along the painted sideline under soft floodlight blur.',
      category: 'Action',
      image: '/images/photo-15-touchline-touch.jpg',
      alt: 'Soccer player controlling the ball at the yellow touchline with glowing background lights',
      exif: 'Canon EOS 90D · EF 70–200mm f/2.8L · 200mm · f/2.8 · 1/1600s · ISO 3200',
    },
    {
      id: 'open-field',
      title: 'Open Field',
      caption:
        'Side-profile run across the crisp white yard markings with deep night stands behind.',
      category: 'Action',
      image: '/images/photo-16-field-stride.jpg',
      alt: 'Side-profile shot of a soccer player running across field markings at night',
      exif: 'Canon EOS 90D · 50–100mm f/1.8 Art · 100mm · f/2.8 · 1/800s · ISO 4000',
    },
    {
      id: 'goalpost-frame',
      title: 'Before the Set Piece',
      caption:
        'Still figure framed beneath the bright yellow upright and white crossbars against the dark sky.',
      category: 'Portrait',
      image: '/images/photo-17-goalpost-focus.jpg',
      alt: 'Player number 2 standing on turf looking toward the goal beneath a glowing yellow upright at night',
      exif: 'Canon EOS 90D · 50–100mm f/1.8 Art · 87mm · f/2.8 · 1/800s · ISO 4000',
    },
    {
      id: 'sideline-pace',
      title: 'Sideline Pace',
      caption:
        'Mid-stride separation along the midfield arc under crisp evening lighting.',
      category: 'Action',
      image: '/images/photo-18-sideline-sprint.jpg',
      alt: 'Two players crossing paths mid-stride on green turf at night',
      exif: 'Canon EOS 90D · EF 70–200mm f/2.8L · 90mm · f/2.8 · 1/640s · ISO 4000',
    },
    {
      id: 'pre-kickoff-laces',
      title: 'Pre-Kickoff Routine',
      caption:
        'Quiet kneeling moment lacing boots as the sky settles into deep blue dusk.',
      category: 'Portrait',
      image: '/images/photo-19-tying-cleats.jpg',
      alt: 'Soccer player kneeling on turf tying cleats beneath a blue twilight sky',
      exif: 'Canon EOS 90D · 50–100mm f/1.8 Art · 72mm · f/2.2 · 1/800s · ISO 6400',
    },
    {
      id: 'waiting-for-whistle',
      title: 'Waiting for Kickoff',
      caption:
        'Rock Hill warmup portrait balanced against the glowing red scoreboard digits behind.',
      category: 'Portrait',
      image: '/images/photo-20-rock-hill-stand.jpg',
      alt: 'Rock Hill player standing on the pitch with blurred glowing scoreboard reading 239 behind',
      exif: 'Canon EOS 90D · 50–100mm f/1.8 Art · 81mm · f/2.2 · 1/800s · ISO 6400',
    },
    {
      id: 'eye-on-the-ball',
      title: 'Eye on the Ball',
      caption:
        'Layered night formation framing #8, waiting opponents, and the match ball along the right edge.',
      category: 'Action',
      image: '/images/photo-21-number-8-ball.jpg',
      alt: 'Player number 8 watching opponents and the soccer ball across the field under night lights',
      exif: 'Canon EOS 90D · EF 70–200mm f/2.8L · 200mm · f/2.8 · 1/800s · ISO 6400',
    },
    {
      id: 'blue-hour-duo',
      title: 'Two Sides of the Pitch',
      caption:
        'Opposing jerseys standing side by side beneath a deep cobalt night sky.',
      category: 'Portrait',
      image: '/images/photo-22-blue-hour-duo.jpg',
      alt: 'Rock Hill player number 3 and opposing player number 9 standing side by side beneath a deep blue sky',
      exif: 'Canon EOS 90D · EF 70–200mm f/2.8L · 70mm · f/2.8 · 1/800s · ISO 6400',
    },
    {
      id: 'tracking-high',
      title: 'Tracking the Ball',
      caption:
        'Mid-air gaze following a high ball down the field as stadium lights dot the background.',
      category: 'Action',
      image: '/images/photo-23-night-run.jpg',
      alt: 'Soccer player running across turf looking up into the night sky to track a high ball',
      exif: 'Canon EOS 90D · EF 70–200mm f/2.8L · 200mm · f/2.8 · 1/800s · ISO 4000',
    },
    {
      id: 'number-nine-horizon',
      title: 'Number Nine',
      caption:
        'Over-the-shoulder glance across the pitch under crisp overhead lights and night sky.',
      category: 'Portrait',
      image: '/images/photo-24-number-9-look.jpg',
      alt: 'Player number 9 glancing left across the illuminated green field at night',
      exif: 'Canon EOS 90D · 50–100mm f/1.8 Art · 100mm · f/2.8 · 1/800s · ISO 4000',
    },
    {
      id: 'after-rain-macro',
      title: 'Small Bloom',
      caption:
        'Shallow-depth garden frame isolating a pale blossom tucked deep inside tangled green stems.',
      category: 'Detail',
      image: '/images/photo-25-garden-macro.jpg',
      alt: 'Small pale flower nestled deep within dense vibrant green garden foliage',
      exif: 'Canon EOS Rebel T6i · EF-S 18–135mm · 135mm · f/6.3 · 1/250s · ISO 100',
    },
  ],

  cta: {
    headline: "Let's work together!",
    subcopyLine1: 'INTERESTED IN ROBOTICS, HARDWARE, RESEARCH,',
    subcopyLine2: 'OR SOFTWARE COLLABORATION? REACH OUT.',
    linkLabel: 'Contact',
    backgroundImage: '/images/editorial-cta.jpg',
    backgroundAlt:
      'Moody misty mountain ridges descending into calm reflective slate-green water at dusk',
  },
};
