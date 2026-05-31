# Example output

**This is a real run** — the agent processed a ~490-word CS chapter on B-trees and produced 28 cards (25 basic + 3 cloze) covering 11 sub-topics. The TSV imports cleanly into Anki.

The agent's chat message:

> Generated 28 cards (25 basic + 3 cloze) covering history, motivation, definition, height, properties, search, insert, delete, B+ tree, and practical sizing. Saved to `./flashcards/cs-b-trees.tsv` and `./flashcards/cs-b-trees-review.md`.
>
> Most likely to need review: cards 4 and 21 — card 4 is a two-blank cloze where both blanks resolve to the same token (`m`), which is mildly degenerate; card 21 ("which two techniques") edges close to a list card.
>
> Sample cards:
>
> **Card 18 (Basic)**
> Front: During B-tree insertion, what happens when the target leaf is already full?
> Back: It is split into two nodes around the median key, and the median is promoted to the parent.
> Tags: `cs::data-structures::b-trees::operations::insert`
>
> **Card 26 (Cloze)**
> Front: Typical disk-resident B-trees use node sizes of about `{{c1::4 KB or 8 KB}}` to align with `{{c2::filesystem pages}}`.
> Tags: `cs::data-structures::b-trees::practice _cloze`

A sampling of cards the agent produced (excerpts from the review sidecar):

```markdown
### Topic: cs::data-structures::b-trees::motivation

#### Card 1 (Basic)
**Front**: Roughly how much slower are disk reads than memory reads?
**Back**: About 10,000 times slower.

#### Card 2 (Basic)
**Front**: Who introduced B-trees, and in what year?
**Back**: Bayer and McCreight, in 1972.

### Topic: cs::data-structures::b-trees::properties

#### Card 5 (Basic)
**Front**: In a B-tree of minimum degree t, what is the maximum number of keys an internal node may hold?
**Back**: 2t − 1.

#### Card 6 (Basic)
**Front**: In a B-tree of minimum degree t, what is the maximum number of children an internal node may have?
**Back**: 2t.

#### Card 7 (Basic)
**Front**: What invariant about leaves does a B-tree maintain?
**Back**: All leaves are at the same depth.

### Topic: cs::data-structures::b-trees::operations::delete

#### Card 22 (Basic)
**Front**: What technique does B-tree delete use to maintain the minimum-keys invariant when a node would underflow?
**Back**: Merge with an adjacent sibling, or borrow a key from a sibling, before recursing down.

### Topic: cs::data-structures::b-trees::practice

#### Card 27 (Basic)
**Front**: A B+ tree of 4 billion keys with order ~250 has roughly what height?
**Back**: Height 5.
```

The corresponding TSV rows (literal tabs between columns):

```
Roughly how much slower are disk reads than memory reads?	About 10,000 times slower.	cs::data-structures::b-trees::motivation
Who introduced B-trees, and in what year?	Bayer and McCreight, in 1972.	cs::data-structures::b-trees::history
In a B-tree of minimum degree t, what is the maximum number of keys an internal node may hold?	2t − 1.	cs::data-structures::b-trees::properties
Typical disk-resident B-trees use node sizes of about {{c1::4 KB or 8 KB}} to align with {{c2::filesystem pages}}.		cs::data-structures::b-trees::practice _cloze
```

What the agent did well in this run:

- **Atomized aggressively.** The "Properties" section listed three properties in one passage; the agent generated three separate cards, one per property, sharing the `properties` tag.
- **Picked numerical takeaways correctly.** "10,000× slower" and "height 5 for 4B keys" are genuine content, not throwaway illustrations.
- **Honest self-review.** Two cards (4 and 21) flagged for review — the agent acknowledged its own weaker cards rather than padding.
- **No fabricated content.** The "Background" section of the chapter mentions Bayer and McCreight once; the agent did not invent additional context from training data.
