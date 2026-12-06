import { describe, expect, it } from "vitest";
import { EXTEND_EVENT_KEY, fromGoogleEvent, isExtendEvent } from "./calendar-google";

describe("agenda do Google", () => {
  it("evento com horário", () => {
    expect(fromGoogleEvent({
      id: "abc123", summary: " Reunião ", updated: "2026-12-06T10:00:00Z", htmlLink: "https://www.google.com/calendar/event?eid=x",
      hangoutLink: "https://meet.google.com/aaa-bbbb-ccc", start: { dateTime: "2026-12-08T09:00:00-03:00" }, end: { dateTime: "2026-12-08T10:00:00-03:00" },
    })).toEqual({
      googleEventId: "abc123", title: "Reunião", startsAt: "2026-12-08T12:00:00.000Z", endsAt: "2026-12-08T13:00:00.000Z", allDay: false,
      location: null, meetUrl: "https://meet.google.com/aaa-bbbb-ccc", htmlLink: "https://www.google.com/calendar/event?eid=x", googleUpdatedAt: "2026-12-06T10:00:00.000Z",
    });
  });

  it("dia inteiro vai da meia-noite do dia à meia-noite do dia seguinte, em São Paulo", () => {
    const i = fromGoogleEvent({ id: "dia1", start: { date: "2026-12-25" }, end: { date: "2026-12-26" } })!;
    expect([i.allDay, i.startsAt, i.endsAt]).toEqual([true, "2026-12-25T03:00:00.000Z", "2026-12-26T03:00:00.000Z"]);
    expect(i.title).toBe("(sem título)");
  });

  it("descarta cancelado, id estranho, sem datas ou com fim antes do início", () => {
    expect(fromGoogleEvent({ id: "x1", status: "cancelled", start: { date: "2026-12-25" }, end: { date: "2026-12-26" } })).toBeNull();
    expect(fromGoogleEvent({ id: "id com espaço", start: { date: "2026-12-25" } })).toBeNull();
    expect(fromGoogleEvent({ id: "x2" })).toBeNull();
    expect(fromGoogleEvent({ id: "x3", start: { dateTime: "2026-12-08T10:00:00Z" }, end: { dateTime: "2026-12-08T09:00:00Z" } })).toBeNull();
  });

  it("links só https", () => {
    const i = fromGoogleEvent({ id: "x4", htmlLink: "javascript:alert(1)", hangoutLink: "http://meet", start: { dateTime: "2026-12-08T09:00:00Z" }, end: { dateTime: "2026-12-08T10:00:00Z" } })!;
    expect([i.htmlLink, i.meetUrl]).toEqual([null, null]);
  });

  it("reconhece evento criado pelo sistema", () => {
    expect(isExtendEvent({ id: "a", extendedProperties: { private: { [EXTEND_EVENT_KEY]: "uuid" } } })).toBe(true);
    expect(isExtendEvent({ id: "a" })).toBe(false);
  });
});
