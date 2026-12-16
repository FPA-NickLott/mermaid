# TBC-ishikawa-label-spacing: Keep fishbone labels readable

## Goal

Dense Ishikawa diagrams remain readable without manually editing each label. Authors can add more room when desired.

## Context

The supplied diagram contains several wrapped labels on the same bones. The renderer allocates uniform rows based mainly on descendant counts and uses the leftmost text to place each subsequent pair. Neither accounts for actual label and box extents. Existing `diagramPadding` only affects the outer margin, and `useMaxWidth` only scales the output. Neither changes internal spacing.

## Scope

- Adjust spacing automatically using rendered label dimensions, including eliminated labels and their symbols.
- Expose one Ishikawa-specific minimum label gap in SVG pixels (`labelSpacing`, default 8), configurable in frontmatter. Increase space rather than shrink text or hide items.
- Preserve tree structure, alternation, labels, elimination, and both classic and hand-drawn looks. No generic edge routing, new syntax, label-width controls, or changes to the supplied working file.

## Acceptance Criteria

1. The supplied diagram and a public dense fixture render without intersecting label bounds by default. A logical label includes its elimination mark and any category box, including its painted outline. Head text is part of the head, not a separate obstacle.
2. `ishikawa.labelSpacing` is an edge-to-edge minimum in SVG user units: vertical on either side of the spine and horizontal between pairs and the head. It is not clearance from every connector. It accepts numbers from 0 to 1000 inclusive; invalid values use 8. At zero, labels may touch but must not overlap.
3. Wrapped labels, explicit line breaks, larger fonts, root-only diagrams and leaf categories render without dropped labels in both looks. Branches remain attached to their intended parent segments, and category tips meet the category boxes. Document the setting and distinguish it from outer padding and responsive scaling.

## Verification Plan

- Use Chromium to measure actual minimum clearance in SVG user units by default and with zero, larger, and invalid settings. Exercise asymmetric pairs, an unpaired category, explicit breaks, larger rendered fonts, and responsive scaling. Check the original diagram separately without committing its contents.
- Verify label counts and connector attachment in the public fixture. Run Ishikawa parser and rendering tests, including the eliminated-items regression, and check generated config types.

## Rollback Plan

Revert the layout and configuration commits; no diagram migration is needed. Remove `labelSpacing` from any files intended for older Mermaid versions.
