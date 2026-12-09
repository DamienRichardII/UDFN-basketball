import { test } from "node:test";
import assert from "node:assert/strict";
import { parseClock, startIso, endIso, upcoming } from "../lib/eventTime.ts";
import type { UdfnEvent } from "../lib/types.ts";

const ev = (date: string, time: string, slug = date): UdfnEvent => ({ id: slug, slug, property: "sfas", title: slug, date, time } as unknown as UdfnEvent);

test("reads the times typed in the admin", () => {
  assert.deepEqual(parseClock("2:00 PM"), [14, 0]);
  assert.deepEqual(parseClock("2pm"), [14, 0]);
  assert.deepEqual(parseClock("2.30 pm"), [14, 30]);
  assert.deepEqual(parseClock("12 PM"), [12, 0]);
  assert.deepEqual(parseClock("12:15 am"), [0, 15]);
  assert.deepEqual(parseClock("14:00"), [14, 0]);
  assert.deepEqual(parseClock("19h"), [19, 0]);
  assert.equal(parseClock("TBC"), null);
});

test("start and end in London time, winter and summer", () => {
  assert.equal(startIso(ev("2026-12-20", "2:00 PM – 5:00 PM")), "2026-12-20T14:00:00+00:00");
  assert.equal(endIso(ev("2026-12-20", "2:00 PM – 5:00 PM")), "2026-12-20T17:00:00+00:00");
  assert.equal(startIso(ev("2027-07-10", "18:30")), "2027-07-10T18:30:00+01:00");
  assert.equal(new Date(endIso(ev("2027-07-10", "18:30"))).toISOString(), "2027-07-10T21:30:00.000Z");
  assert.equal(startIso(ev("2027-03-01", "TBC")), "2027-03-01T00:00:00+00:00");
  assert.equal(endIso(ev("2027-03-01", "TBC")), "2027-03-01T23:59:00+00:00");
});

test("the next event is the first one not finished yet", () => {
  const a = ev("2026-12-20", "2:00 PM – 5:00 PM", "a"), b = ev("2027-01-17", "6pm", "b");
  const during = new Date("2026-12-20T15:00:00Z").getTime();
  const after = new Date("2026-12-20T17:30:00Z").getTime();
  assert.deepEqual(upcoming([b, a], during).map((e) => e.slug), ["a", "b"]);
  assert.deepEqual(upcoming([b, a], after).map((e) => e.slug), ["b"]);
});
