---
name: philippines-timezone
description: Locks USAB calendar dates, current day, age checks, and date displays to Philippines time. Use when modifying or adding any date, time, timezone, birthDate, today, streak, journey day, publishedAt, or schedule change in this project.
---

# Philippines timezone

USAB is a Socorro, Philippines app. Calendar dates follow `Asia/Manila` everywhere.

When modifying or adding date changes, follow Philippines timezone everywhere.

## Rules

- Current day is the `Asia/Manila` calendar date. Do not use the server, browser, or UTC date for "today".
- Do not use `getFullYear()`, `getMonth()`, or `getDate()` for business dates. Those follow the host timezone.
- Do not use `toISOString().slice(0, 10)` for "today". That is the UTC date.
- Use `phTodayIsoDate()` and `phDateParts()` from `lib/ph-time.ts`.
- Date-only values such as `birthDate` stay `YYYY-MM-DD`. Store them as `@db.Date` and parse as UTC midnight so the calendar day does not shift.
- Age, under-18 consent, streaks, journey days, and daily caps use the Manila calendar date.
- Instants such as `createdAt` may stay UTC in the database. Any "which day is this" decision still converts to `Asia/Manila`.
- Host `TZ=Asia/Manila` is not enough. Code must name `Asia/Manila` explicitly.

## Examples

```ts
import { phTodayIsoDate, phDateParts } from "@/lib/ph-time";

const today = phTodayIsoDate();
const { year, month, day } = phDateParts();
```

Wrong:

```ts
const today = new Date().toISOString().slice(0, 10);
const year = new Date().getFullYear();
```
