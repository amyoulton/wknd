# About Us Page: Visual Critique Plan

## Goal
Compare the migrated About Us page (`/us/en/about-us`) with the original at https://wknd.site/us/en/about-us and list the visual differences. **The first pass only finds issues.** Nothing changes in code or content until you choose which fixes to make.

## What's on the page
- **Section 1:** "About Us" H1
- **Section 2:** "Our Contributors" heading, an italic intro line, and a `cards-profile square` block with 4 people (square portraits)
- **Section 3:** "WKND Guides" heading, an italic intro line, and a `cards-profile` block with 3 people (round portraits). This section has the `space-above` style.
- **Metadata:** title and description
- **Header and footer:** shared with the rest of the site and already migrated. They're checked only for how they sit on this page.

## Scope
- **Full page** at three widths: desktop (1440px), tablet (768px), and mobile (375px).
- **Each section** compared side by side with the original: the H1, both card sections, and the spacing between sections.
- **Inside each card:** portrait size and shape, name typography, the uppercase role label, the social icon buttons (look, size, order and spacing), and the gutters and columns of the grid.
- **Behaviour:** how many cards sit in each row at each width (original: 1 on phone, 2 on tablet, 4 on desktop), hover and focus states on the social buttons, and any layout shift while portraits load.

## Issues to check first
These are known or likely gaps, to confirm or rule out during the critique:
1. **H1 underline:** the site's global styles underline every H1. The original underlines H1s only on trip detail pages, so the About Us H1 probably shouldn't have one.
2. **Breakpoint mismatch:** the site header switches layout at 900px, while the original switches at 1025px. The card grid already uses 768px and 1025px. Check the 900–1025px range for header and content misalignment.
3. **Social link order:** Kumar Selveraj's links are in the order Facebook, Instagram, Twitter, while everyone else has Facebook, Twitter, Instagram. Check whether the original does the same, so it's a source quirk, or whether the import changed it.
4. **Section spacing:** the 120px `space-above` before WKND Guides, and the spacing below the last cards before the footer.
5. **Intro text:** the uppercase headings and the 14px/35px italic intro lines, compared with the original's font, letter spacing and width.
6. **Portraits:** both shapes (square for Contributors, round for Guides), the 164px size, and how the images are cropped.
7. **Social icons:** whether the icons look like the original's icon font (the Facebook icon is shifted left on purpose), and whether the hidden labels still give screen readers a name for each button.
8. **Card grid edges:** the negative side margins on the card grid, checked for horizontal scroll or cut-off cards on mobile.

## How the critique runs
- Use the visual-critique workflow at **full-page level**, comparing the local preview against the live original.
- Capture the original's styles and screenshots at each width, then the preview's. Compare section by section using computed styles first and screenshots only where pixels matter.
- Group findings by **severity** (major layout, typography and spacing, minor polish). For each one, note whether the cause is page-specific (block CSS or content) or site-wide (global styles, header or footer).
- **Report only:** no fixes are applied in this pass.

## Output
A list of issues, each with:
- the section and element
- what the original shows and what the migrated page shows, with measured values
- the likely cause (file or style rule)
- a suggested fix, and whether it affects other pages (for example, the global H1 underline)

## Checklist
- [ ] Open the original About Us page at desktop, tablet and mobile widths and record its layout, typography and spacing
- [ ] Open the migrated About Us page in the preview at the same widths
- [ ] Compare the H1 block (font, size, underline, spacing)
- [ ] Compare Our Contributors (heading, intro, 4 square cards, grid columns at each width)
- [ ] Compare WKND Guides (120px spacing above, heading, intro, 3 round cards, grid alignment)
- [ ] Compare card details (portrait size, shape and crop; name and role type; social buttons' size, icons, order and spacing)
- [ ] Check hover and focus on the social buttons
- [ ] Check the 900–1025px range for breakpoint mismatches
- [ ] Check mobile for horizontal overflow from the card grid's negative margins
- [ ] Check layout shift while portraits load
- [ ] Check how the header and footer sit on this page (spacing to the content)
- [ ] Write up the findings, ranked by severity, with the likely cause and whether each fix is page-specific or site-wide
- [ ] Ask which issues to fix. Any fixes happen locally first, and nothing is uploaded to Document Authoring or published without your explicit request.

*Running the critique needs Execute mode. This plan only describes it.*
