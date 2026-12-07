---
name: brxp-brief
description: Phase 2 of a BRXProd project — find out what is being built. Asks whether the client is a demo or real and whether the site is new or existing, collects design material (mood boards, mockups, Figma or paper.design files, reference sites), then runs a short adaptive questionnaire and writes PROJECT_BRIEF.md for approval. Works with or without a connected site. Use when the user runs `/brxp-brief`, wants a brief or questionnaire, or brxp-start picks this phase.
---

# /brxp-brief

Output: an approved `PROJECT_BRIEF.md` (copy
`.claude/skills/brxp-brief/templates/PROJECT_BRIEF.md` if missing). Never
overwrite what the user already wrote.

**How to ask:** a few questions at a time (two to four), each with a suggested
answer where one is sensible, and always allow *you decide* or *later*. Don't
ask what a document, the design material or the Site context already answers.

## 1. Two opening questions

1. **Demo client (made up) or real client?**
2. **New site, or changing an existing one?** For existing: what changes, and
   what must not.

Record both under *Project type*.

## 2. Design material and fidelity

Ask whether the user will supply any: written brief, mood board, mockups,
screenshots, a Figma or paper.design file, reference websites or images — or
nothing.

- Files go in `inspiration/` at the project root.
- **Figma / paper.design:** read through its MCP connection if the project has
  one; otherwise ask for exported frames. Never guess at an unseen design.
- **Reference websites:** open them in the browser and screenshot.

Fidelity follows the source; confirm it, and let the user override:

| Supplied | Fidelity | Meaning |
|---|---|---|
| Written brief, mood board, mockups, Figma / paper.design | **High** | match it — colours, type, shapes, layout and sections (AGENTS.md › Design fidelity) |
| Other websites, loose images | **Inspiration** | take the feel; our own layouts. Never copy their text or images |
| Nothing | **Agent proposes** | `brxp-design` offers two or three directions |

Record each item and its fidelity under *Design material*. Look at the images,
not only the text.

## 3. Pre-fill

Fill sections from the supplied documents and, when connected, the Site context
(`brxprod/get-site-context`) — it is the owner's own words. Note the source
under each section filled. Where sources disagree, ask.

## 4. Questionnaire — only the gaps

**Both:** industry; what is being built and its goal; audience; voice and
spelling; pages; primary and secondary calls to action; forms; imagery;
anything special (see *Special instructions*).

**Demo client:** ask only industry, what is being built, the tone wanted and
anything the demo must show off. Then **invent a consistent fictional client**:
name, offer, people, copy, testimonials and statistics. Mark them as
placeholders in the brief, and use reserved contact values (example.com,
fictional phone ranges). Never name a real business or person.
Images: the site's media library first, then stock
(`brxprod/find-unsplash-photo`), converted to WebP, with credits recorded.

**Real client:** also ask business facts, products or services and prices,
people, contact details, proof (testimonials, awards, stats), existing
branding, content sources, legal or accessibility requirements, deadline.
**Never pass stock photos off as the client's own** premises, products,
listings or team: until real photos arrive use labelled placeholders, with alt
text saying so.
**Never invent any of these** — leave `_TODO_` and list each under *Needed from
the client*.

## 5. Approve

Summarise the brief in a few lines, list the gaps, and ask the user to approve
or correct it. On approval tick **Brief** in *Progress*. Next: offer a mood
board (`brxp-mood`, optional), else `brxp-design` (or `brxp-setup` first if there
is no site yet).
