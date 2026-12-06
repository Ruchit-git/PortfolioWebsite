# Portfolio Website Completion Plan

## Goal
Complete the static GitHub Pages portfolio so Unity game development, shipped projects, technical contributions, and contact paths are clear to recruiters. Preserve the existing dark/green identity, Bootstrap foundation, real project screenshots, and static hosting.

## Audit findings
- The project is static HTML, CSS, and JavaScript; there is no build step.
- The working tree already contains local portfolio refinements. Existing unrelated `.qwen/PROJECT_SUMMARY.md` edits are out of scope and must be preserved.
- The site showcases 24 project cards: shipped and completed game projects, additional client engagements and prototypes, and engineering tools. Eighteen projects have dedicated case-study pages; the remaining cards open the project gallery.
- The resume PDF and a real portrait are absent. A contact form endpoint is also absent. Do not create fake files, pretend the placeholder portrait is a real photo, or link to an unconfigured service.
- The public Rescue Box listings use the name 'Rescue Box: Water Puzzle Game' and describe a water-rescue physics puzzle. Archived 2024 marketing copy calls the earlier project 'Box Blast - Target Shooter' and describes enemy-target shooting. Present the public name and current store links; identify Box Blast only as the earlier project name, and avoid unsupported current mechanics or level counts.
- The current Flip The Tile listing describes seven modes, including friend and CPU play. Keep public product facts separate from the case study's documented foundational implementation work.
- The existing site and its user-supplied review support a Unity-first professional identity, project-led presentation, concise case studies, and keyboard/reduced-motion care.

## Final page order
1. Hero
2. Featured & All Projects
3. About
4. Technical Expertise
5. Experience
6. Education
7. Additional Info
8. Contact

## Recruiter journey and interaction flow

1. **Orient:** The hero establishes the Unity role, specializations, location, and the two primary actions: explore work or make contact.
2. **Inspect evidence:** Featured case studies lead into the searchable/filterable project gallery.
3. **Build confidence:** About and Technical Expertise explain the developer's focus and tools behind the work. Each project opens a detail modal or a dedicated case-study page; store links open the live product pages.
4. **Confirm background:** Experience and Education follow the work samples.
5. **Reach out:** Contact offers direct LinkedIn and GitHub routes; no fake form or resume download is shown.

Navigation remains available in the sticky header. On small screens it becomes a Bootstrap menu and closes after a section is selected. A top reading indicator supports orientation; the back-to-top control appears after scrolling.

## UI system and responsive behavior

- **Direction:** Quiet, technical, game-development portfolio. Deep green-black canvas, restrained mint accent, soft borders, generous spacing, compact mono labels, and real project imagery.
- **Hierarchy:** Large name and Unity role first; project actions lead straight into featured work; section headings and project cards share consistent typography, surfaces, radii, and button heights.
- **Controls:** Clear active navigation, visible keyboard focus, thumb-friendly controls, labeled search/filter buttons, result count and empty state, semantic case-study links, and a screenshot gallery with close/next/previous controls.
- **Desktop:** Text-led, centered hero introduction with project actions; multi-column project and skill cards; centered experience timeline.
- **Tablet/mobile:** Stacked hero with paired actions that wrap when needed, collapsed navigation, single-column or two-column cards according to available width, wrapped dates, and full-width searchable gallery controls.

## Motion design

- Hero content enters softly on load; the featured image lifts slightly on pointer hover.
- Cards and timeline entries reveal with a short fade and upward movement as they enter view.
- Buttons, filters, and gallery controls use brief color/border/position transitions to communicate hover and active states.
- Reading progress animates with scroll using a requestAnimationFrame update.
- All optional motion is disabled for `prefers-reduced-motion`; anchor and back-to-top scrolling follow the same preference. Content remains visible when JavaScript or IntersectionObserver is unavailable.

## Interaction inventory

| Area | User action | Expected response |
|---|---|---|
| Header | Select a section | Smoothly scrolls; mobile menu closes; active section is indicated |
| Hero | Select Explore Projects / Contact | Moves to the corresponding section |
| Projects | Search or select a category | Updates matching cards, result count, active state, or empty-state reset |
| Project card | Select details/gallery | Opens project information and screenshots; store links remain direct |
| Gallery modal | Use keyboard arrows, thumbnails, or close | Changes screenshot and count, retains focus, and restores focus on close |
| Back to top | Activate after scrolling | Returns to the top with reduced-motion-aware behavior |
| Any section | Use keyboard or reduced-motion settings | Focus remains visible and motion preference is honored |

## UI/UX implementation status

- [x] Recruiter journey, section order, and project-first navigation.
- [x] Consistent visual tokens, cards, typography, controls, section spacing, and mobile layout refinements.
- [x] Reading progress indicator and responsive hero scroll cue.
- [x] Intersection-based reveal motion with stagger, plus reduced-motion and unsupported-browser fallback.
- [x] Reduced-motion-aware in-page and back-to-top scrolling.
- [x] Preserve search/filter, empty state, modal gallery, keyboard handling, and direct contact paths.

## Research basis
- Google Search Essentials: use clear, descriptive wording for the page title, headings, and links.
- Unity portfolio curriculum: show role-relevant work and evidence of contribution.
- WCAG 2.2 and WAI accessibility principles: keep controls keyboard-operable, retain visible focus, and respect reduced-motion settings.
- web.dev image guidance: prioritize the hero image, defer lower-page imagery, and set intrinsic dimensions.
- GitHub Pages documentation: retain the simple static deployment model.
- Current product facts checked against the public [Google Play listing](https://play.google.com/store/apps/details?id=com.dds.boxblastshooter) and [Apple App Store listing](https://apps.apple.com/ph/app/rescue-box-water-puzzle-game/id6739194972).

## Completion work
- [x] Add Shoot The Ball, Cannon Shooter - Smash It All, and Jigsaw Puzzle 3D Brain Game to the filterable gallery with project details and relevant store/source links. Cannon Shooter and Jigsaw Puzzle use official Play Store icons and screenshots. No matching Shoot The Ball Play Store listing was found, so its illustrated cover is identified as project artwork.
- [x] Add four completed client projects (Cruzado Domino, My Readologist, OnYourLeft, Goat Dash) as supporting gallery entries.
- [x] Add the six additional archive-backed projects with clear private-client, pre-production, prototype, and tools labels. Unverified Pot Shot and Smash Fest references remain excluded. Dedicated case-study pages were added for all thirteen recent projects. My Readologist now uses official Play Store screenshots and links to its verified Google Play and App Store listings. Other client project covers remain labeled illustrations where matching product screenshots were unavailable.
- [x] Keep Unity Game Developer as the primary positioning and make web/general software secondary.
- [x] Keep project cards individually operable and remove click behavior from whole article containers.
- [x] Honor reduced-motion preferences and improve narrow-screen spacing.
- [x] Remove dead resume links and the unconfigured contact form; keep functional LinkedIn/GitHub contact routes.
- [x] Improve hero image loading and metadata.
- [x] Put project work immediately after the hero, ahead of About and Technical Expertise, then follow with Experience and Education.
- [x] Align Rescue Box wording with its current public store identity while retaining its older Box Blast history without stale gameplay claims.
- [x] Remove unsupported availability wording and stale education-semester status.
- [x] Review and refine project claims to avoid implying unverified individual ownership, metrics, or later product changes.
- [x] Review section anchors/order and run `git diff --check` on the edited site files. An unrelated pre-existing `.qwen/PROJECT_SUMMARY.md` diff has trailing whitespace and was left untouched; no test suite was added.

## Personal assets still needed for full personal polish
- Actual resume PDF.
- Professional photo, if desired.
- A configured contact-form service, if a form is desired.

These items require the user's real assets or service details; the site remains usable through LinkedIn and GitHub without them.

- [x] Add a Tools & Architecture filter and label original SVG project art as illustrations rather than screenshots.
- [x] Render the portfolio and project cards at 390px, 500px, tablet, and desktop CSS viewport widths; no horizontal overflow was found.
- [x] Rendered all 18 case-study pages at 390px, tablet, and desktop widths; no horizontal overflow was found.
- [x] Verify in the current source that all 24 project cards map to unique data records and each case-study link resolves. Earlier Chrome checks covered project filters/search, the gallery data, and the four-slide My Readologist gallery.
- [x] Audit every local portfolio image reference: no missing image files; add exact intrinsic width and height attributes to reserve layout space.
- [x] Preserve square/portrait artwork in project cards and case-study galleries with `object-fit: contain`; give portrait screenshots portrait frames, with tall-frame sizing relaxed on narrow screens.
- [x] Render image-fit contact sheets in Chrome at desktop and mobile viewport sizes and visually inspect store screenshots, icons, and illustrated covers.
- [x] Strengthen the hero headline and simplify capability tags; keep the hero focused on the developer instead of repeating project content shown immediately below.
- [x] Keep the Ultimate Profiler showcase in Featured Work and let the hero actions wrap cleanly on narrow screens.
- [x] Add a custom 1200×630 social preview using the portfolio's dark green visual system; update Open Graph/Twitter metadata and preconnect to the page's external asset hosts.
- [x] Visually inspect the text-led hero in Chrome using mobile and desktop viewports; verify the social preview at its native size.
