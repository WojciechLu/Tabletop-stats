import type { RegisterOptions } from "react-hook-form";

import { isNonEmptyGuid } from "../../../../models/types/Guid";
import {
  composeLocalDateTime,
  isHalfHour,
  isValidLocalDate,
  timeProvider,
} from "../../../../utils/time";
import { SessionLogFormValues } from "./types";

export type FormRules = Omit<
  RegisterOptions<SessionLogFormValues>,
  "value" | "disabled" | "setValueAs" | "valueAsNumber" | "valueAsDate"
>;

const SESSION_NAME_LENGTH_ERROR =
  "Session name must be between 5 and 200 characters.";
const HALF_HOUR_ERROR =
  "Select a full or half hour (e.g. 18:00, 18:30).";
const RPG_SYSTEM_REQUIRED_ERROR = "RPG system is required.";
const CAMPAIGN_REQUIRED_ERROR = "Campaign is required in Adventure mode.";
const ADVENTURE_REQUIRED_ERROR = "Adventure is required in Adventure mode.";

function isValidRpgSystem(value: unknown): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const code = (value as { code?: unknown }).code;
  return typeof code === "string" && code.length >= 3;
}

export function isCompleteDateTime(date?: string, hour?: string): boolean {
  if (!date || !hour || !isValidLocalDate(date) || !isHalfHour(hour)) {
    return false;
  }
  return !Number.isNaN(
    timeProvider.parseUtc(composeLocalDateTime(date, hour)),
  );
}

export function validateEndNotBeforeStart(
  values: SessionLogFormValues,
): true | string {
  if (
    !isCompleteDateTime(values.startDate, values.startHour) ||
    !isCompleteDateTime(values.endDate, values.endHour)
  ) {
    return true;
  }

  const startMs = timeProvider.parseUtc(
    composeLocalDateTime(values.startDate, values.startHour),
  );
  const endMs = timeProvider.parseUtc(
    composeLocalDateTime(values.endDate, values.endHour),
  );

  return endMs > startMs || "End time must be later than start time.";
}

export const sessionNameRules: FormRules = {
  required: "Session name is required.",
  validate: (value) => {
    if (typeof value !== "string") return SESSION_NAME_LENGTH_ERROR;

    const trimmedLength = value.trim().length;
    return (
      (trimmedLength >= 5 && trimmedLength <= 200) ||
      SESSION_NAME_LENGTH_ERROR
    );
  },
};

export const startDateRules: FormRules = {
  required: "Start date is required.",
  validate: (value) =>
    (typeof value === "string" && isValidLocalDate(value)) ||
    "Start date is invalid.",
};

export const endDateRules: FormRules = {
  required: "End date is required.",
  validate: (value, formValues) => {
    if (typeof value !== "string" || !isValidLocalDate(value)) {
      return "End date is invalid.";
    }
    return validateEndNotBeforeStart(formValues);
  },
};

export const startHourRules: FormRules = {
  required: "Start time is required.",
  validate: (value) =>
    (typeof value === "string" && isHalfHour(value)) || HALF_HOUR_ERROR,
};

export const endHourRules: FormRules = {
  required: "End time is required.",
  validate: (value, formValues) => {
    if (typeof value !== "string" || !isHalfHour(value)) {
      return HALF_HOUR_ERROR;
    }
    return validateEndNotBeforeStart(formValues);
  },
};

export const rpgSystemRules: FormRules = {
  required: RPG_SYSTEM_REQUIRED_ERROR,
  validate: (value) => isValidRpgSystem(value) || RPG_SYSTEM_REQUIRED_ERROR,
};

export const playersRules: FormRules = {
  validate: (value) =>
    (Array.isArray(value) &&
      value.some((player) => isNonEmptyGuid(player?.id))) ||
    "Select at least one player.",
};

export const campaignIdRules: FormRules = {
  validate: (value, formValues) =>
    formValues.isOneShot ||
    (typeof value === "string" && isNonEmptyGuid(value)) ||
    CAMPAIGN_REQUIRED_ERROR,
};

export const adventureIdRules: FormRules = {
  validate: (value, formValues) =>
    formValues.isOneShot ||
    (typeof value === "string" && isNonEmptyGuid(value)) ||
    ADVENTURE_REQUIRED_ERROR,
};
