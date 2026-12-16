---
description: 'Map the causes of a problem as a fishbone (cause-and-effect) diagram, with cause categories branching off a central spine.'
---

# Ishikawa diagram (v11.12.3+)

Ishikawa diagrams are used to represent causes of a specific event (or a problem).
They are also known as fishbone diagrams, herringbone diagrams or cause-and-effect diagrams.
The diagram resembles a fish skeleton, with the main problem at the head and the causes branching off from the spine.

## Syntax

```mermaid
ishikawa-beta
    Blurry Photo
    Process
        Out of focus
        Shutter speed too slow
        Protective film not removed
        Beautification filter applied
    User
        Shaky hands
    Equipment
        LENS
            Inappropriate lens
            Damaged lens
            Dirty lens
        SENSOR
            Damaged sensor
            Dirty sensor
    Environment
        Subject moved too quickly
        Too dark
```

- The first line is the event (problem) of the diagram.
- Subsequent lines are causes of the event.
- "Fishbone" structure is indicated by indentation.

## Label spacing

Mermaid measures the labels and makes room for them automatically. For more breathing room,
add `ishikawa.labelSpacing` to the diagram's frontmatter:

```mermaid
---
config:
  ishikawa:
    labelSpacing: 18
---
ishikawa-beta
    Blurry photo
    Equipment
        Image stabilisation turned off
        Tripod mounting plate is loose
    Lighting
        Long exposure
```

`labelSpacing` sets the minimum gap in SVG units. It defaults to `8` and accepts numbers from
`0` to `1000`. At `0`, Mermaid still makes room for labels. Invalid values use the default.
Increasing the gap can make the diagram wider or taller. `diagramPadding` changes only the
outer margin, and `useMaxWidth` scales the finished diagram to fit the available width.

## Eliminated items

Prefix an item with an ASCII hyphen followed by a space or tab (`- Item`) to mark it as
eliminated. Its label is displayed with visible strike-through and one adjacent `×` symbol.
The item and its connecting branch remain in the diagram, so ruled-out causes can stay visible
alongside candidates that still need investigation. No special font or HTML is required.

```mermaid
ishikawa-beta
    Blurry Photo
    Equipment
        - Dirty lens
        Damaged sensor
    - Process
        Shutter speed too slow
```

In this example, `Dirty lens` and `Process` are crossed out and each has a `×` beside it.
`Shutter speed too slow` remains active: elimination applies only to the explicitly prefixed item,
not to its children, parents, or siblings.

- Both `ishikawa` and `ishikawa-beta` support this syntax.
- Effects (the first item), causes, and nested subcauses can all be marked eliminated.
- One or more spaces or tabs must separate the hyphen from a nonempty label. The prefix is not
  displayed, and it does not change the indentation or hierarchy.
- Every line of a wrapped or multiline eliminated label is crossed out. The adjacent symbol is not.
- `-Item`, `-5`, `--Item`, a lone `-`, internal hyphens, and non-ASCII dashes remain ordinary text.
- Remove the `- ` prefix to restore an item's ordinary presentation.

```warning
Labels previously beginning with `- ` now indicate elimination instead of displaying that prefix
literally. There is no escape syntax for a literal label starting with this reserved sequence.
```
