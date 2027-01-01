export type ReportRange =
  | "today"
  | "12h"
  | "3h"
  | "1h"
  | "week"
  | "2weeks"
  | "month"
  | "year"
  | "custom";

export type ReportRangeResult = {
  match: Record<string, Date>;
  bucket: "15m" | "30m" | "hour" | "day";
  format: "%Y-%m-%dT%H:%M" | "%Y-%m-%dT%H" | "%Y-%m-%d";
};

const kenyaOffsetMs = 3 * 60 * 60 * 1000;

function kenyaStartOfDay(date: Date) {
  const kenya = new Date(date.getTime() + kenyaOffsetMs);
  return new Date(
    Date.UTC(
      kenya.getUTCFullYear(),
      kenya.getUTCMonth(),
      kenya.getUTCDate(),
    ) - kenyaOffsetMs,
  );
}

export function resolveReportRange(
  range: string,
  from: string,
  to: string,
  now = new Date(),
): ReportRangeResult {
  const selected = range as ReportRange;
  const match: Record<string, Date> = {};
  let bucket: ReportRangeResult["bucket"] = "day";

  if (selected === "custom") {
    const startDate = from || to;
    const endDate = to || from;
    match.$gte = new Date(`${startDate}T00:00:00.000+03:00`);
    match.$lte = new Date(`${endDate}T23:59:59.999+03:00`);
    const fromDate = new Date(`${startDate}T00:00:00.000+03:00`);
    const toDate = new Date(`${endDate}T23:59:59.999+03:00`);
    const days = Math.max(
      1,
      Math.ceil((toDate.getTime() - fromDate.getTime()) / (24 * 60 * 60 * 1000)),
    );
    bucket = days <= 2 ? "hour" : "day";
  } else if (selected === "today") {
    match.$gte = kenyaStartOfDay(now);
    match.$lte = now;
    bucket = "hour";
  } else if (selected === "12h") {
    match.$gte = new Date(now.getTime() - 12 * 60 * 60 * 1000);
    match.$lte = now;
    bucket = "hour";
  } else if (selected === "3h") {
    match.$gte = new Date(now.getTime() - 3 * 60 * 60 * 1000);
    match.$lte = now;
    bucket = "30m";
  } else if (selected === "1h") {
    match.$gte = new Date(now.getTime() - 60 * 60 * 1000);
    match.$lte = now;
    bucket = "15m";
  } else {
    const days =
      selected === "week"
        ? 7
        : selected === "2weeks"
          ? 14
          : selected === "month"
            ? 30
            : 365;
    match.$gte = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    match.$lte = now;
    bucket = "day";
  }

  const format =
    bucket === "15m" || bucket === "30m"
      ? "%Y-%m-%dT%H:%M"
      : bucket === "hour"
        ? "%Y-%m-%dT%H"
        : "%Y-%m-%d";

  return { match, bucket, format };
}
