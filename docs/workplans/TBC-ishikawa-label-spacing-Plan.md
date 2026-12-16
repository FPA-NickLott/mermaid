# TBC-ishikawa-label-spacing: Keep fishbone labels readable (Plan)

## Spec

- [Specification](TBC-ishikawa-label-spacing-Spec.md)

## Overview

Measure SVG labels before placing branches. Allocate non-overlapping vertical bands within each side of a pair and separate adjacent pairs by their horizontal label extents. Grow the output rather than scaling the text.

## Tasks

- [x] Task 1: Prevent label overlap automatically.
  - Reuse the actual SVG labels for measurement and placement. Preserve traversal order, branch attachment, and the existing minimum branch lengths. Keep a gap on each side of the spine and account for category boxes and elimination marks. Verify with a public browser fixture and the original local diagram.
- [ ] Task 2: Expose and document the minimum gap.
  - Wire `ishikawa.labelSpacing` through the config schema, defaults, and renderer. Accept zero and handle invalid values. Add browser coverage for frontmatter and update the syntax docs and changeset. Verify generated outputs.

## Out of scope

Generic line routing, new syntax, label-width controls, and edits to the local input diagram.
