# Example input

Dogfood run: 2026-05-28.

The test dataset was a synthetic but realistic onboarding export written to:

`/tmp/skill-market-dogfood/data-analyst/data/activation_events.csv`

Columns:

- `user_id`
- `signup_date`
- `plan`
- `completed_import`
- `invited_teammate`
- `created_project`
- `retained_30d`

Invocation:

> Use the data-analyst subagent. data_path: /tmp/skill-market-dogfood/data-analyst/data/activation_events.csv. question: "Which onboarding step is most associated with 30-day retention?"

The agent loaded the CSV with pandas, ran mandatory EDA first, generated two PNG figures, and wrote:

`/tmp/skill-market-dogfood/data-analyst/analysis/onboarding-retention/findings.md`
