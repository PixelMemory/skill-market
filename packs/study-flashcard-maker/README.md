# Study Flashcard Maker

A single-agent flashcard generator for students. Feed it a chapter, lecture notes, or a study summary, and it produces a deck of well-designed flashcards in Anki-importable TSV format.

The pack isn't a generic "turn text into Q/A pairs" tool. It applies the actual principles of effective flashcard design — atomic facts, minimum information, avoidance of ambiguity, cloze deletions for definitions — so the cards work for long-term retention.

## What it does

1. Reads your source material (chapter, notes, summary).
2. Identifies the atomic facts and key concepts worth memorizing.
3. Generates cards using effective-flashcard principles (see "Quality bar" below).
4. Writes:
   - A TSV file you import directly into Anki (`File → Import`).
   - A markdown sidecar with every card laid out for human review.

## What you give it

| Input | Required | What it is |
|---|---|---|
| `source_file` | yes | Path to markdown/text. PDFs need to be converted first (`pdftotext` or similar) |
| `deck_name` | no | Name in Anki. Default: source filename |
| `target_card_count` | no | Approximate cards to generate (default 30). Actual count goes ±20% based on density |
| `include_clozes` | no | Cloze-deletion cards for definitions (default true) |

## What you get back

- **`flashcards/<deck-slug>.tsv`** — three columns (Front, Back, Tags). Import via Anki's `File → Import` menu. Set deck = your deck name; type = Basic or Cloze depending on the card type (the file separates them by tag).
- **`flashcards/<deck-slug>-review.md`** — every card laid out for review. Edit before import if any cards are wrong.

## Compatibility

| Platform | Status | Notes |
|---|---|---|
| Claude Code | ✓ Supported | File read/write only |
| GPT | Supported (untested) | Manual-paste Custom GPT variant. Produces Anki TSV from pasted or uploaded source material. |

## Installing

```bash
npx skillmarket install study-flashcard-maker <your-project>
npx skillmarket install study-flashcard-maker <your-project> --platform gpt
```

or the shell installer:

```bash
./install/install-pack.sh packs/study-flashcard-maker /path/to/your/project
```

The GPT install exports a paste-ready instructions file under
`skill-market-exports/study-flashcard-maker/`.

## Trying it out

```
project/
└── notes/
    └── biology/
        └── chapter-7-photosynthesis.md
```

In Claude Code:

> Use the flashcard-maker subagent. Source: ./notes/biology/chapter-7-photosynthesis.md. Deck: Biology — Photosynthesis. Target ~25 cards.

The agent reads the chapter, picks atomic facts, generates ~25 cards, and writes the TSV plus the review sidecar.

## Quality bar (what makes the cards good)

The agent applies these explicitly. You can see in the review sidecar where each principle was applied.

1. **Minimum information**: every card targets one fact. "What are the inputs and outputs of photosynthesis?" gets split into two cards.
2. **Cloze deletions for definitions**: `Photosynthesis converts light energy into {{c1::chemical energy}} stored in {{c2::glucose}}.` Better than a Q/A pair because it preserves context.
3. **No ambiguous prompts**: "What is X?" with multiple valid answers gets rewritten as "X is defined as ___."
4. **Atomic facts only**: avoid lists. "The 3 stages of cellular respiration" gets split into 3 cards.
5. **Bidirectional pairs for relationships**: if "ATP is produced in the ___" matters, also have "Where is ATP produced?" as a separate card.
6. **No "all of the above" / multiple choice**: spaced-repetition rewards recall, not recognition.
7. **Tagged for retrieval**: every card gets at least one topic tag (`biology::photosynthesis::light-reactions`).

## What it isn't

- **Not a textbook reader for PDFs.** Convert PDFs first.
- **Not a study plan**: it makes cards; you study them.
- **Not a generator for math problem-solving**: it's good at facts and definitions; for "how to derive X" you want a different tool.
- **Not multilingual auto-translation**: it uses the source's language and doesn't translate.

## Limits

- Long sources (>50K tokens) are read in full. The output is still capped by `target_card_count` — the agent will pick the most important facts.
- For dense technical material (CS theory, physics), the agent skews toward definitions and avoids deriving cards that require multi-step reasoning. Those are bad spaced-repetition fodder anyway.
