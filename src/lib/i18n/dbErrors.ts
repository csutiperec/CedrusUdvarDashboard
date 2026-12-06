import type { Locale } from "./config";

/**
 * Messages raised by the database functions (see supabase/migrations) are
 * written in English. This puts them into the viewer's language.
 */
const HU: [RegExp, string | ((...groups: string[]) => string)][] = [
  [/Cannot book a slot in the past/i, "Múltbeli időpontot nem lehet foglalni."],
  [/A booking must stay within one day/i, "Egy foglalás nem nyúlhat át másik napra."],
  [/(\S+) is open from (\d\d:\d\d)\S* to (\d\d:\d\d)/i, (name, from, to) => `${AMENITY_HU[name] ?? name} nyitvatartása: ${from}–${to}.`],
  [/Bookings must follow the (\d+) minute slots/i, (m) => `A foglalásnak a ${m} perces idősávokhoz kell igazodnia.`],
  [/You can book at most (\d+) /i, (n) => `Naponta legfeljebb ${n} idősávot foglalhatsz.`],
  [/You already have a booking at this time/i, "Erre az időpontra már van foglalásod."],
  [/This slot is fully booked/i, "Ez az idősáv már betelt."],
  [/Cannot sign up for a past day/i, "Elmúlt napra nem lehet jelentkezni."],
  [/Trash is not collected on that day/i, "Azon a napon nincs szemétszállítás."],
  [/Give the day back and sign up again instead/i, "Inkább add vissza a napot, és jelentkezz újra."],
  [/You can tick this off on the day you do it/i, "A feladat napján pipálhatod ki."],
  [/Task not found/i, "A feladat nem található."],
  [/Someone has already taken this task/i, "Ezt a feladatot már valaki elvállalta."],
  [/You can't claim a task you posted/i, "A saját kiírt feladatodat nem vállalhatod el."],
  [/You can only give back a task you're working on/i, "Csak olyan feladatot adhatsz vissza, amelyen dolgozol."],
  [/You can only finish a task you're working on/i, "Csak olyan feladatot fejezhetsz be, amelyen dolgozol."],
  [/This task isn't waiting for review/i, "Ez a feladat nem vár jóváhagyásra."],
  [/Only the person who posted this task can confirm it/i, "Csak a feladat kiírója hagyhatja jóvá."],
  [/You can't confirm your own work/i, "A saját munkádat nem hagyhatod jóvá."],
  [/Only the person who posted this task can remove it/i, "Csak a feladat kiírója törölheti."],
  [/This task is already closed/i, "Ez a feladat már le van zárva."],
  [/Invalid photo/i, "Érvénytelen fotó."],
  [/Report not found/i, "A bejelentés nem található."],
  [/Only the reporter or an admin can change the status/i, "Csak a bejelentő vagy egy adminisztrátor módosíthatja az állapotot."],
];

const AMENITY_HU: Record<string, string> = { Pool: "A medence", Grill: "A grill" };

export function translateDbError(message: string, locale: Locale): string {
  if (locale !== "hu") return message;
  for (const [pattern, text] of HU) {
    const match = message.match(pattern);
    if (match) return typeof text === "string" ? text : text(...match.slice(1));
  }
  return message;
}
