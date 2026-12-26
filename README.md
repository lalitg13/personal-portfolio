<div align="center">
  <img src="docs/readme/hero-banner.svg" alt="Lalit Gudla — Electrical & Computer Engineering" width="100%" />
</div>

<br />

<p align="center">
  <sub>
    <strong>ASPIRING ELECTRICAL &amp; COMPUTER ENGINEER</strong> &nbsp;&middot;&nbsp;
    <a href="https://personal-portfolio-six-tau-96.vercel.app"><strong>LIVE SITE</strong></a> &nbsp;&middot;&nbsp;
    <a href="https://github.com/lalitg13">GITHUB</a> &nbsp;&middot;&nbsp;
    <a href="https://www.linkedin.com/in/lalit-gudla/">LINKEDIN</a> &nbsp;&middot;&nbsp;
    <a href="mailto:gudlalalitchandra@gmail.com">EMAIL</a>
  </sub>
</p>

<br />

> *Building hardware-software integrated systems across autonomous robotics, control systems, computer vision, and native software engineering.*

---

<sub><strong>01 &nbsp;&middot;&nbsp; DESIGN SYSTEM</strong></sub>

### Minimalist Editorial Architecture

Every surface uses sharp `0px` corners, hairline `1px` rules, zero drop shadows, and a restrained four-band palette paired with **Cormorant Garamond** (display, italic dates, infinite marquee) and **Inter** (uppercase tracked UI &amp; body copy).

<p align="center">
  <img src="docs/readme/palette-strip.svg" alt="Four-band editorial color system: #141414, #4A7065, #DCE7DF, #734935" width="100%" />
</p>

---

<sub><strong>02 &nbsp;&middot;&nbsp; ROUTES &amp; EXPERIENCE</strong></sub>

| Route | Band Transition | What It Holds |
| :--- | :--- | :--- |
| **`/about`** | `#141414` &rarr; `#4A7065` &rarr; `#141414` | Editorial hero, asymmetric bio, expandable experience table, 2&times;2 metrics grid, recognition &amp; skills |
| **`/work`** | `#141414` &rarr; `#4A7065` | Minimal hero leading into a stacked serif project index with neighbor dimming &amp; inline hover thumbnails |
| **`/work/:slug`** | `#141414` &rarr; `#DCE7DF` | Overlapping cover photo into a sage-mint detail reading band with optional YouTube demo embed |
| **`/blog`** | `#141414` | Asymmetric two-column listing (compact landscape left card, larger featured right card) |
| **`/blog/:slug`** | `#141414` &rarr; `#DCE7DF` | Light sage-mint article reader with charcoal ink and right-hand metadata sidebar |
| **`/contact`** | `#141414` &rarr; `#4A7065` | Hairline-ruled directory for email (click-to-copy), GitHub, LinkedIn, and education |

Every route closes with a full-bleed pre-footer call-to-action banner and a terracotta (`#734935`) footer featuring an infinite scrolling serif marquee (`Lalit Gudla *`), transitioning with a CSS blur + opacity fade (`0.34s`).

---

<sub><strong>03 &nbsp;&middot;&nbsp; SELECTED WORK</strong></sub>

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="public/images/editorial-drone.jpg" alt="Waterproof LiDAR Flood-Detection Drone" width="100%" />
      <br />
      <strong>Waterproof LiDAR Flood-Detection Drone</strong><br />
      <sub><em>Congressional App Challenge Submission</em></sub><br /><br />
      Weather-sealed UAV integrating Pixhawk autopilot, GPS navigation, ESP32-CAM visual telemetry, and TF-Luna LiDAR for real-time water-level and altitude readings.<br /><br />
      <sub><code>PIXHAWK</code> &middot; <code>GPS</code> &middot; <code>ESP32-CAM</code> &middot; <code>TF-LUNA LIDAR</code> &middot; <code>PYTHON</code></sub>
    </td>
    <td width="50%" valign="top">
      <img src="public/images/editorial-zenith.jpg" alt="Zenith — iOS Grade & GPA Tracker" width="100%" />
      <br />
      <strong>Zenith &mdash; iOS Grade &amp; GPA Tracker</strong><br />
      <sub><em>Mobile App Development (iOS)</em></sub><br /><br />
      Native SwiftUI application for tracking grades and calculating GPA securely with ClassLink integration and local iOS Keychain encryption.<br /><br />
      <sub><code>SWIFTUI</code> &middot; <code>SWIFT</code> &middot; <code>KEYCHAIN</code> &middot; <code>CLASSLINK</code></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="public/images/editorial-relayaid.jpg" alt="RelayAid — HackUTD: Zero Day" width="100%" />
      <br />
      <strong>RelayAid</strong><br />
      <sub><em>Built at HackUTD: Zero Day</em></sub><br /><br />
      Collaborative software solution built under hackathon constraints to address real-world response and coordination challenges.<br /><br />
      <sub><code>HACKUTD: ZERO DAY</code> &middot; <code>COLLABORATIVE SOFTWARE</code></sub>
    </td>
    <td width="50%" valign="top">
      <img src="public/images/editorial-frc.jpg" alt="FRC Team 6901 KnightFall Electrical Architecture" width="100%" />
      <br />
      <strong>FRC Team 6901 &mdash; Electrical Architecture</strong><br />
      <sub><em>FIRST Robotics Competition (KnightFall)</em></sub><br /><br />
      Designing, wiring, and debugging the robot power distribution board (PDP/PDH), roboRIO, motor controllers, and sensor harnesses under competition timelines.<br /><br />
      <sub><code>PDP / PDH</code> &middot; <code>ROBORIO</code> &middot; <code>MOTOR CONTROLLERS</code> &middot; <code>HARNESSES</code></sub>
    </td>
  </tr>
</table>

---

<sub><strong>04 &nbsp;&middot;&nbsp; RESEARCH &amp; EXPERIENCE</strong></sub>

| Period | Role | Organization | Focus |
| :--- | :--- | :--- | :--- |
| *Nov 2026 &ndash; Present* | **REMOTE HIGH SCHOOL RESEARCH INTERN** | PAIA Lab &mdash; UTRGV | Robot perception, YOLO, SORT, PyTorch, XLeRobot |
| *May 2026 &ndash; Aug 2026* | **INTERN (AI &amp; EDGE SYSTEMS)** | Invences Inc. | AI, Edge Computing, Private 5G/6G Roadmaps |
| *Active Subteam* | **ELECTRICAL SUBTEAM MEMBER** | FRC Team 6901 (KnightFall) | Wiring, power distribution, roboRIO debugging |
| *Class of 2028* | **HIGH SCHOOL JUNIOR** | Rock Hill High School | Frisco, TX &middot; PCEP&trade; Certified |

---

<sub><strong>05 &nbsp;&middot;&nbsp; LOCAL SETUP &amp; CUSTOMIZATION</strong></sub>

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Type-check & build production bundle
npm run preview  # Serve built site locally
```

All copy, links, experience rows, projects, skills, and blog entries live in a single typed file:

- **[`src/data/portfolio.ts`](src/data/portfolio.ts)** &mdash; Edit bio, links, add `AABTech Lab — MSU Texas`, add `RelayAid` stack/repo details, or drop any YouTube URL into `youtubeUrl`.
- **[`public/images/`](public/images/)** &mdash; Swap editorial artwork with real project photography or a portrait anytime.
- **SPA Hosting** &mdash; Because routing uses client-side paths (`/about`, `/work`, `/blog`, `/contact`), configure fallback rewrites to `/index.html` on Vercel, Netlify, or Cloudflare Pages.

<details>
<summary><sub><strong>PROJECT STRUCTURE</strong></sub></summary>

```text
personal-portfolio/
├── docs/readme/          # Editorial SVG banners & palette strip for GitHub README
├── public/
│   ├── favicon.svg
│   └── images/           # 8 editorial photographs mapped to sections & projects
├── src/
│   ├── components/       # Navbar, CtaBanner, Footer (marquee)
│   ├── data/portfolio.ts # Single source of truth for all content
│   ├── pages/            # About, Work, ProjectDetail, Blog, BlogDetail, Contact
│   ├── utils/youtube.ts  # Privacy-friendly YouTube ID extractor & embed helper
│   ├── App.tsx           # Client-side router & blur transition wrapper
│   ├── index.css         # Four-band palette tokens, marquee & transition keyframes
│   └── types.ts          # TypeScript interfaces
└── vite.config.ts
```

</details>

---

<sub><strong>06 &nbsp;&middot;&nbsp; LICENSE &amp; CONTACT</strong></sub>

Built and maintained by **Lalit Gudla** &middot; [GitHub](https://github.com/lalitg13) &middot; [LinkedIn](https://www.linkedin.com/in/lalit-gudla/) &middot; [gudlalalitchandra@gmail.com](mailto:gudlalalitchandra@gmail.com)

<br />

<div align="center">
  <img src="docs/readme/footer-marquee.svg" alt="Lalit Gudla — Built with React, TypeScript, Vite & Tailwind CSS v4" width="100%" />
</div>
