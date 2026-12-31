import assert from "node:assert/strict";
import test from "node:test";
import { adjustedClose, addUtcDays, AS_OF_LABEL, bindHistoricalPrices, entryCloseLabel, filedEntryPrint, formatAsOfLabel, forwardClose, isoDate, PRICE_SOURCE, QUOTE_AS_OF, tradingSession } from "./quotes";

test("the published as-of date is the last session in the adjusted-close file", () => {
  assert.equal(QUOTE_AS_OF, "2026-12-30");
  assert.equal(AS_OF_LABEL, formatAsOfLabel(QUOTE_AS_OF));
  assert.equal(AS_OF_LABEL, "30 Dec 2026");
  assert.ok(PRICE_SOURCE.includes(AS_OF_LABEL));
  assert.equal(PRICE_SOURCE.includes("Oct 22, 2026"), false);
  assert.equal(adjustedClose("AAPL", new Date("2026-10-21T00:00:00.000Z")), 343.73);
  assert.equal(adjustedClose("AAPL", new Date("2026-10-22T00:00:00.000Z")), 347.96);
  assert.equal(adjustedClose("AAPL", new Date("2026-10-23T00:00:00.000Z")), 347.47);
  assert.equal(adjustedClose("AAPL", new Date("2026-10-26T00:00:00.000Z")), 343.65);
  assert.equal(adjustedClose("AAPL", new Date("2026-11-13T00:00:00.000Z")), 356.27);
  assert.equal(adjustedClose("AAPL", new Date("2026-11-19T00:00:00.000Z")), 349.21);
  assert.equal(adjustedClose("NVDA", new Date("2026-11-18T00:00:00.000Z")), 150.96);
  assert.equal(adjustedClose("NVDA", new Date("2026-11-19T00:00:00.000Z")), 145.98);
  assert.equal(adjustedClose("NVDA", new Date("2026-11-20T00:00:00.000Z")), 125.53);
  assert.equal(adjustedClose("AAPL", new Date("2026-11-20T00:00:00.000Z")), 342.56);
  assert.equal(adjustedClose("NVDA", new Date("2026-11-23T00:00:00.000Z")), 165.05);
  assert.equal(adjustedClose("NVDA", new Date("2026-11-24T00:00:00.000Z")), 155.38);
  assert.equal(adjustedClose("NVDA", new Date("2026-11-25T00:00:00.000Z")), 149.3);
  assert.equal(adjustedClose("NVDA", new Date("2026-11-27T00:00:00.000Z")), 150.49);
  assert.equal(adjustedClose("AAPL", new Date("2026-11-30T00:00:00.000Z")), 354);
  assert.equal(adjustedClose("AAPL", new Date("2026-12-04T00:00:00.000Z")), 345.87);
  assert.equal(adjustedClose("NVDA", new Date("2026-11-30T00:00:00.000Z")), 152.55);
  assert.equal(adjustedClose("NVDA", new Date("2026-12-01T00:00:00.000Z")), 156.67);
  assert.equal(adjustedClose("NVDA", new Date("2026-12-02T00:00:00.000Z")), 151.96);
  assert.equal(adjustedClose("NVDA", new Date("2026-12-04T00:00:00.000Z")), 139.03);
  assert.equal(adjustedClose("AAPL", new Date("2026-12-30T00:00:00.000Z")), 339.98);
  assert.equal(adjustedClose("NVDA", new Date("2026-12-30T00:00:00.000Z")), 136.89);
  assert.equal(forwardClose("AAPL", new Date("2026-10-27T00:00:00.000Z"), 14), 348.25);
  assert.equal(forwardClose("AAPL", new Date("2026-10-07T00:00:00.000Z"), 14), 343.73);
  assert.equal(forwardClose("AAPL", new Date("2026-10-08T00:00:00.000Z"), 14), 347.96);
  assert.equal(forwardClose("AAPL", new Date("2026-10-09T00:00:00.000Z"), 14), 347.47);
  assert.equal(forwardClose("AAPL", new Date("2026-10-12T00:00:00.000Z"), 14), 343.65);
});

test("NFLX 21 Apr 2026 is the post-split adjusted close in the 90s", () => {
  const price = adjustedClose("NFLX", new Date("2026-04-21T00:00:00.000Z"));
  assert.equal(price, 92.58);
  assert.ok(price > 90 && price < 100);
});

test("NFLX 30 Jul 2024 is the same split-adjusted scale", () => {
  const july = adjustedClose("NFLX", new Date("2024-07-30T00:00:00.000Z"));
  assert.equal(july, 62.26);
  const april = adjustedClose("NFLX", new Date("2026-04-21T00:00:00.000Z"));
  assert.ok(april / july < 3);
});

test("entry prices use the adjusted close when no raw filing is registered", () => {
  const session = new Date("2026-09-04T00:00:00.000Z");
  assert.equal(filedEntryPrint("anika-desai", "UNH", session), null);
  assert.equal(filedEntryPrint("alice-chen", "NVDA", session), null);
  assert.equal(entryCloseLabel("anika-desai", "UNH", session), "Adjusted close");
  assert.equal(entryCloseLabel("alice-chen", "NVDA", session), "Adjusted close");
  assert.equal(entryCloseLabel("marcus-ellison", "UNH", session), "Adjusted close");
});

test("Labor Day 2026 resolves to the Friday session", () => {
  const labor = new Date("2026-09-07T00:00:00.000Z");
  const session = new Date("2026-09-04T00:00:00.000Z");
  assert.equal(isoDate(tradingSession("UNH", labor)), "2026-09-04");
  assert.equal(adjustedClose("UNH", session), 394.71);
  assert.equal(filedEntryPrint("anika-desai", "UNH", session), null);
  assert.equal(adjustedClose("NVDA", session), 230.1);
  assert.equal(filedEntryPrint("alice-chen", "NVDA", session), null);
  for (const symbol of ["COP", "AAPL", "ORCL", "AVGO", "MSFT", "LLY", "NVDA", "AMZN", "UNH"]) {
    assert.equal(isoDate(tradingSession(symbol, labor)), "2026-09-04");
    assert.equal(adjustedClose(symbol, labor), adjustedClose(symbol, session));
  }
});

test("a closed session uses the prior adjusted close and does not invent one", () => {
  const sunday = new Date("2026-04-19T00:00:00.000Z");
  const friday = adjustedClose("NFLX", new Date("2026-04-17T00:00:00.000Z"));
  assert.equal(adjustedClose("NFLX", sunday), friday);
  assert.equal(friday, 97.31);
});

test("each horizon is the adjusted close that many calendar days later", () => {
  const call = new Date("2026-04-21T00:00:00.000Z");
  for (const days of [14, 30, 60, 90]) {
    const later = addUtcDays(call, days);
    const forward = forwardClose("NFLX", call, days);
    assert.equal(forward, adjustedClose("NFLX", later), isoDate(later));
    assert.ok(forward != null && forward > 50 && forward < 120);
  }
  assert.equal(isoDate(addUtcDays(call, 14)), "2026-05-05");
  assert.equal(isoDate(addUtcDays(call, 60)), "2026-06-20");
  assert.equal(isoDate(addUtcDays(call, 90)), "2026-07-20");
});

test("missing history throws instead of inventing a price", () => {
  assert.throws(() => adjustedClose("NOTRACKED", new Date("2026-04-21T00:00:00.000Z")), /Refusing to invent/);
  assert.throws(() => adjustedClose("NFLX", new Date("2020-01-02T00:00:00.000Z")), /Refusing to invent/);
  assert.throws(() => adjustedClose("NFLX", new Date("2027-01-04T00:00:00.000Z")), /Refusing to invent/);
});

test("import rejects a price that is not the adjusted close", () => {
  assert.throws(
    () =>
      bindHistoricalPrices({
        ticker: "NFLX",
        date: "2026-04-21",
        priceAtCall: 47.14,
        price14d: null,
        price30d: null,
        price60d: null,
        price90d: null,
        price1y: null,
      }),
    /47\.14/,
  );
  const bound = bindHistoricalPrices({
    ticker: "NFLX",
    date: "2026-04-21",
    priceAtCall: 92.58,
    price14d: null,
    price30d: null,
    price60d: null,
    price90d: null,
    price1y: null,
  });
  assert.equal(bound.priceAtCall, 92.58);
  assert.equal(bound.price14d, forwardClose("NFLX", new Date("2026-04-21T00:00:00.000Z"), 14));
  assert.equal(bound.price60d, forwardClose("NFLX", new Date("2026-04-21T00:00:00.000Z"), 60));
  assert.equal(bound.price90d, forwardClose("NFLX", new Date("2026-04-21T00:00:00.000Z"), 90));
});
