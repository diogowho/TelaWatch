import { useCallback, useMemo, useState } from "react";

import { useTranslation } from "@/i18n";

import { todayString } from "./use-schedule-data";

export interface WeekDay {
  iso: string;
  dayNumber: number;
  weekdayShort: string;
}

export interface MonthOption {
  key: string;
  label: string;
  date: Date;
}

export function toIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getWeekDays(baseDate: Date, locale: string): WeekDay[] {
  const day = baseDate.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(baseDate);
  monday.setDate(baseDate.getDate() + diffToMonday);
  const formatter = new Intl.DateTimeFormat(locale, { weekday: "narrow" });

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return {
      iso: toIsoDate(d),
      dayNumber: d.getDate(),
      weekdayShort: formatter.format(d),
    };
  });
}

export function getMonthOptions(
  centerDate: Date,
  locale: string,
): MonthOption[] {
  const options: MonthOption[] = [];
  const formatter = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  });
  for (let offset = -6; offset <= 6; offset++) {
    const d = new Date(
      centerDate.getFullYear(),
      centerDate.getMonth() + offset,
      1,
    );
    options.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: formatter.format(d),
      date: d,
    });
  }
  return options;
}

export function useScheduleCalendar() {
  const { locale } = useTranslation();
  const [baseDate, setBaseDate] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<string>(() => todayString());

  const weekDays = useMemo(
    () => getWeekDays(baseDate, locale),
    [baseDate, locale],
  );

  const monthOptions = useMemo(
    () => getMonthOptions(new Date(), locale),
    [locale],
  );

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        month: "long",
        year: "numeric",
      }).format(baseDate),
    [baseDate, locale],
  );

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "long",
        month: "short",
        day: "numeric",
      }),
    [locale],
  );

  const formatHeaderDate = useCallback(
    (date: string) => dateFormatter.format(new Date(`${date}T00:00:00`)),
    [dateFormatter],
  );

  const changeWeek = useCallback((deltaWeeks: number) => {
    setBaseDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + deltaWeeks * 7);
      return next;
    });
    // Move the selected day
    setSelectedDate((prev) => {
      const d = new Date(`${prev}T00:00:00`);
      d.setDate(d.getDate() + deltaWeeks * 7);
      return toIsoDate(d);
    });
  }, []);

  const selectDate = useCallback((iso: string) => {
    setBaseDate(new Date(`${iso}T00:00:00`));
    setSelectedDate(iso);
  }, []);

  return {
    baseDate,
    selectedDate,
    setSelectedDate,
    weekDays,
    monthOptions,
    monthLabel,
    formatHeaderDate,
    changeWeek,
    selectDate,
  };
}
