# Example output

Actual dogfood output excerpts:

`grant-draft.md`:

```markdown
# Grant Draft

## Community Need and Rural Reach (30%)

Rural Robotics Pathways will expand a 12-week after-school robotics pilot from
one rural middle school to three schools, serving an estimated 120 students in
grades 6-8. The program addresses a practical access gap: students in the
target communities have limited local options for applied STEM enrichment that
connect engineering concepts to hands-on design work.

TODO(user): insert eligible rural county names exactly as the call defines them.

## Measurable Student Outcomes (25%)

The expansion will track enrollment, attendance, completion, student project
completion, and pre/post STEM self-efficacy survey responses. The prior pilot
served 38 students, but the current brief does not include attendance,
completion, or survey results.

TODO(user): provide pilot attendance rate, completion rate, and any pre/post
survey summary before submission.

## Feasibility and Organizational Capacity (25%)

The applicant has already delivered one 12-week pilot and has a verbal district
commitment for expansion. The proposed scale-up is staged across three schools,
allowing curriculum reuse while keeping site coordination manageable.

TODO(user): add staff roles, weekly delivery schedule, and named district contact.

## Sustainability and Partner Commitment (20%)

The district partner is verbally committed, but the application should not imply
a signed partnership until the letter exists.

TODO(user): attach or describe the signed partner letter; if pending, state the
expected date.
```

`criteria-alignment.md`:

```markdown
# Criteria Alignment Report

## Overall Fit

moderate — the project matches the rural STEM access purpose and applicant type,
but submission readiness depends on pilot outcome numbers, eligible-county
language, budget totals, and a signed or clearly pending district letter.

## Criteria Mapping

| Criterion | Draft coverage | Evidence strength | Gap | Revision |
|---|---|---|---|---|
| Community need and rural reach (30%) | Dedicated first section | Medium | County eligibility not supplied | Add county names and local access evidence |
| Measurable student outcomes (25%) | Metrics listed | Weak | Pilot outcomes missing | Insert attendance, completion, and survey data |
| Feasibility and capacity (25%) | Pilot experience described | Medium | Staffing and schedule absent | Add staff roles and delivery plan |
| Sustainability and partner commitment (20%) | Partner noted cautiously | Weak | No signed letter | Add letter status and partner contact |

## Unsupported or Risky Claims

| Claim | Issue | Required fix |
|---|---|---|
| "District partnership is secured" | Brief says verbal commitment only | Use "verbally committed" until a signed letter exists |
| "Pilot improved STEM confidence" | No survey results supplied | Add real results or remove the claim |
| "Budget is cost-effective" | No budget total supplied | Add budget and cost-per-student calculation |

## Submission Readiness

needs evidence before submission
```

Dogfood finding: weighted criteria were easy to under-serve with a generic narrative template. The prompts now require section structure and depth to follow the funder's published weighted criteria when available.
