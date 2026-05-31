# Example input

A CS student has class notes at `./notes/btrees.md` — a ~500-word chapter on B-trees covering: motivation (disk vs memory access), formal properties (min/max keys per node), operations (search, insert with split, delete with merge/borrow), and practical variants (B+ tree, page sizes). Excerpt:

```markdown
# Chapter 12 — B-Trees

## Motivation

When a dataset is too large to fit in main memory, the access pattern of a
balanced binary search tree becomes expensive. Each node access is potentially
a disk read, and disk reads are roughly 10,000 times slower than memory reads.
The **B-tree** was introduced by Bayer and McCreight in 1972 to solve this
problem.

A B-tree of order *m* (sometimes called *t*, the minimum degree) is a
self-balancing search tree in which every node can have up to *m* children.

## Properties

A B-tree of minimum degree *t* (where *t* ≥ 2) has these properties:

1. Every node other than the root has at least *t − 1* keys; the root has at
   least 1 key.
2. Every internal node has at most *2t − 1* keys, and therefore at most *2t*
   children.
3. All leaves are at the same depth.

[... more sections on Search, Insert, Delete, B+ trees, practical sizes ...]
```

In Claude Code:

> Use the flashcard-maker subagent. Source: ./notes/btrees.md. Deck: "CS — B-Trees". Target ~25 cards.

The agent reads the file, identifies ~40 atomic facts, picks the strongest ~28, and outputs the TSV plus a markdown sidecar.

See [`output.md`](output.md) for the actual run.
