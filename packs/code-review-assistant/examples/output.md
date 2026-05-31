# Example output

**This is a real run** — the reviewer pointed at a small Node/Express commit that added `/login` and `/reset-password` endpoints. The report is what the agent actually wrote, with no editing.

The agent saves the file at `./reviews/<timestamp>-<target-slug>.md` and posts a one-liner back in chat:

> Review saved to `/tmp/dogfood-cr/reviews/20260527T104630Z-head-1..head.md`. Found 4 blockers, 5 major, 4 minor, 2 nits. **Blocked** — SQL injection in both endpoints, plaintext password comparison, forgeable session token. Do not merge.

The full report (excerpt — the live file is ~6KB):

```markdown
# Code Review: HEAD~1..HEAD (feat: add login and password-reset endpoints)

**Reviewed:** 2026-05-27T10:46:30Z
**Focus:** all
**Severity threshold:** nit
**Files changed:** 2 (+38 / -0 lines)

## Summary

Blocked. This change introduces two critical security vulnerabilities (SQL
injection on every new endpoint, and plaintext password comparison) plus a
broken module pattern that places route handlers after `export default`. Do
not merge. Endpoints need parameterized queries and a real password hash
(bcrypt/argon2); import/route registration needs to move above the export.

## Blockers (4)

### 1. SQL injection in `login` — credentials query is string-interpolated
**File:** `src/auth.js:6`
**Issue:** Both `email` and `password` arrive directly from `req.body` (see
`src/server.js:14-15`) and are interpolated into the SQL with no escaping.
An attacker authenticates as any user with `email = "admin@example.com' --"`,
bypassing the password check entirely. Note also that `params` is passed as
`[]` — the code reads as if parameterization were intended but isn't applied.
**Suggested fix:**
   const sql = `SELECT id, email, password_hash, role FROM users WHERE email = ?`;
   query(sql, [email], async (err, rows) => {
     if (err || rows.length === 0) return resolve({ ok: false });
     const ok = await bcrypt.compare(password, rows[0].password_hash);
     resolve(ok ? { ok: true, user: rows[0] } : { ok: false });
   });

### 2. SQL injection in `issueResetToken`
**File:** `src/auth.js:20`
**Issue:** `email` is taken straight from `req.body` and interpolated into
an INSERT. Same parameterization-but-not-really pattern as Blocker 1.
**Suggested fix:**
   const sql = `INSERT INTO reset_tokens (email, token) VALUES (?, ?)`;
   query(sql, [email, token], () => {});

### 3. Passwords compared as plaintext against the stored `password_hash`
**File:** `src/auth.js:6`
**Issue:** The query compares user-supplied `password` directly against
`password_hash`. Either (a) `password_hash` is actually a hash, in which
case login can never succeed, or (b) the column stores plaintext, which
is a data-at-rest vulnerability. Both readings are unacceptable.
**Suggested fix:** Fetch user by email only, then verify with
`bcrypt.compare`.

### 4. Route handlers registered after `export default app`
**File:** `src/server.js:9-24`
**Issue:** `export default app` is on line 9; route registrations and a
second `import` come after. Works only because ESM exports the reference,
not the value — a real maintenance trap and an ESLint `import/first` error
under almost every standard config.
**Suggested fix:** move all imports to the top and routes above the export.

## Major (5)

### 1. Reset token generated with Math.random() — predictable
**File:** `src/auth.js:18`
**Issue:** `Math.random()` is not a CSPRNG; password-reset tokens are bearer
credentials and must be unguessable.
**Suggested fix:**
   import { randomBytes } from "node:crypto";
   const token = randomBytes(32).toString("hex");

### 2. Reset token logged to stdout
**File:** `src/auth.js:19`
**Issue:** Tokens in logs are a well-known credential-leak vector. The
comment "logs the token so support can see it" is exactly backwards.
**Suggested fix:** delete the log line.

### 3. /reset-password is a user-enumeration + email-bombing oracle
**File:** `src/server.js:20-24`, `src/auth.js:17-23`
**Issue:** Always issues a token regardless of whether the email exists.
Unbounded INSERT enables DoS / disk fill; combined with response timing
this becomes an enumeration oracle.
**Suggested fix:** look up the user first, only insert if found, return
identical response either way.

### 4. Reset token never expires, no `used_at`
**File:** `src/auth.js:20`
**Issue:** INSERT writes only (email, token). No expires_at, no used_at —
a permanent, replayable backdoor.
**Suggested fix:** add `expires_at` (15min), hash the token before storing,
add a `used_at` column.

### 5. Session token is `"session-" + user.id` — forgeable
**File:** `src/server.js:16`
**Issue:** Non-secret, deterministic, guessable. Any client that knows or
guesses a user ID can craft a session token.
**Suggested fix:** issue a JWT or random opaque session ID.

## Minor (4)
[... 4 findings: swallowed DB errors; INSERT not awaited; unused token
binding (no email actually sent); no input validation on req.body ...]

## Nits (2)
[... mid-file import (same as Blocker 4); misleading code comment ...]

## What's good

- Endpoints use express.json() and async/await at the route layer.
- login uses a single SQL statement (no N+1) and returns a uniform shape.
- Failed login returns 401 with a generic message — no enumeration via
  differential messaging. The reset endpoint should match this discipline
  (see Major 3).
```

The agent's chat response was the one-liner above — it does not paste the report inline unless asked.
