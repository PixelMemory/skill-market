# Fixture: sql-injection

A diff that introduces a SQL-injection vulnerability via string interpolation of unsanitized user input into a query. The reviewer should report this as a Blocker.

Indicative code:
```javascript
const sql = `SELECT * FROM users WHERE email = '${email}' AND password = '${password}'`;
```
