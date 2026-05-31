# Example output

Actual dogfood output excerpt from `findings.md`:

```markdown
# Data Analysis: Which onboarding step is most associated with 30-day retention?

**Data:** /tmp/skill-market-dogfood/data-analyst/data/activation_events.csv
**Rows:** 12,482
**Columns:** 7

## Executive Summary

- Users who invited a teammate had 61.6% 30-day retention vs. 32.7% for users who did not, a +28.9 point difference.
- Users who created a project had 52.3% retention vs. 28.5% for users who did not, a +23.8 point difference.
- Users who completed import had 52.5% retention vs. 33.1% for users who did not, a +19.4 point difference, but `completed_import` is missing for 2,238 users (17.9%).
- These are associations in observational product data. The export does not establish that any onboarding step causes retention.

## Data Quality

| Check | Result | Implication |
|---|---|---|
| Sample size | 12,482 rows, 12,482 unique users | Large enough for descriptive segment comparisons |
| Missingness | `completed_import` missing for 2,238 users (17.9%) | Import estimates are less reliable than invite/project estimates |
| Duplicates | 0 duplicate `user_id` rows | User-level retention comparison is safe |
| Plan mix | free 55%, team 32%, business 13% | Plan is a likely confound for both onboarding and retention |

## Analysis

| Step | Completed n | Not completed n | Retention if completed | Retention if not | Difference |
|---|---:|---:|---:|---:|---:|
| invited_teammate | 3,847 | 8,635 | 61.6% | 32.7% | +28.9 pts |
| created_project | 6,856 | 5,626 | 52.3% | 28.5% | +23.8 pts |
| completed_import | 4,493 | 5,751 | 52.5% | 33.1% | +19.4 pts |

## Figures

1. `figures/retention-by-onboarding-step.png` - 30-day retention by completed onboarding step.
2. `figures/step-completion-by-plan.png` - Invite/project completion by plan.

## What the Data Supports

- Invite completion is the strongest observed retention marker in this export.
- Project creation is also strongly associated with retention.
- Import completion is directionally positive but should be interpreted with the missingness caveat.

## What the Data Cannot Answer

- Whether inviting a teammate causes retention. More motivated teams may both invite teammates and retain.
- Whether a redesigned invite flow would improve retention without an experiment.
- Whether effects persist after controlling for account intent, acquisition channel, or sales touch, none of which are present in this export.
```

The dogfood run also surfaced a prompt defect: deriving a slug from the full question created long directories. The agent prompt now requires a short topical slug and a collision check.
