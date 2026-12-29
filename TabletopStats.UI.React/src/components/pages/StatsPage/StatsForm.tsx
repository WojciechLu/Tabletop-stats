import { useForm, Controller } from "react-hook-form";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { HTTPError } from "ky";

import { RpgSystem } from "../../../models/RpgSystem";

import Input from "../../common/Input";
import Select, { Item } from "../../common/Modal/Select/Select";
import HalfHourSelect from "../../common/HalfHourSelect";
import Toggle from "../../common/Toggle";
import Button from "../../common/Button";

import dictionaryService from "../../../services/dictionaryService";
import campaignService from "../../../services/campaignService";

import CampaignAdventureSelect from "./components/CampaignAdventureSelect";
import {
  CreateSessionLogPayload,
  SessionLogFormValues,
} from "./components/types";
import { useEffect, useMemo, useState } from "react";
import accountService from "../../../services/accountService";
import { Player } from "../../../models/Player";
import { defaultUser } from "../../../constants/hardcodedUser";
import { guid } from "../../../models/types/Guid";
import sessionLogService from "../../../services/sessionLogService";
import {
  composeLocalDateTime,
  HALF_HOUR_SET,
  isHalfHour,
  timeProvider,
} from "../../../utils/time";

interface StatsFormProps {
  onExpandedChange: (expanded: boolean) => void;
  onClose: () => void;
}

const GUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidNonEmptyGuid(value?: string): boolean {
  return (
    !!value && GUID_REGEX.test(value) && value.toLowerCase() !== EMPTY_GUID
  );
}

function isCompleteDateTime(date?: string, hour?: string): boolean {
  if (!date || !hour || !DATE_REGEX.test(date) || !isHalfHour(hour)) {
    return false;
  }
  return !Number.isNaN(
    timeProvider.parseUtc(composeLocalDateTime(date, hour)),
  );
}

function validateEndNotBeforeStart(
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

  return (
    endMs >= startMs || "End time must be later than or equal to start time."
  );
}

function formatApiFailure(
  message: string | undefined,
  errors: unknown,
  fallback: string,
): string {
  const details: string[] = [];

  if (Array.isArray(errors)) {
    for (const err of errors) {
      if (err && typeof err === "object" && "errorMessage" in err) {
        const text = (err as { errorMessage?: unknown }).errorMessage;
        if (typeof text === "string" && text) details.push(text);
      } else if (typeof err === "string" && err) {
        details.push(err);
      }
    }
  } else if (errors && typeof errors === "object") {
    for (const value of Object.values(errors as Record<string, unknown>)) {
      if (Array.isArray(value)) {
        for (const item of value) {
          if (typeof item === "string" && item) details.push(item);
        }
      }
    }
  }

  const base = message?.trim() || fallback;
  if (details.length === 0) return base;

  return `${base} ${Array.from(new Set(details)).join(" ")}`;
}

const StatsForm = ({ onExpandedChange, onClose }: StatsFormProps) => {
  const queryClient = useQueryClient();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [todayLocal] = useState(() => timeProvider.todayLocal());

  const { data: rpgSystems } = useQuery({
    queryKey: ["fetchRpgSystems"],
    queryFn: () => dictionaryService.fetchRpgSystems(""),
    placeholderData: keepPreviousData,
  });
  const { data: playersResponse } = useQuery({
    queryKey: ["fetchAllPlayers"],
    queryFn: () => accountService.fetchAllAccounts(),
    placeholderData: keepPreviousData,
  });

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<SessionLogFormValues>({
    defaultValues: {
      sessionName: "",
      description: "",
      isOneShot: true,
      players: [],
      startDate: todayLocal,
      startHour: "",
      endDate: todayLocal,
      endHour: "",
      adventureId: undefined,
      campaignId: undefined,
      rpgSystem: undefined,
      gameMaster: undefined,
    },
  });

  const isOneShot = watch("isOneShot");
  const gameMaster = watch("gameMaster");
  const startDate = watch("startDate");
  const startHour = watch("startHour");
  const endDate = watch("endDate");
  const endHour = watch("endHour");

  const players: Player[] = useMemo(
    () => playersResponse?.data ?? [],
    [playersResponse],
  );
  const playerItems: Item[] = useMemo(
    () =>
      players.map((player) => ({
        label: player.name,
        value: player.id,
      })),
    [players],
  );

  useEffect(() => {
    if (isValidNonEmptyGuid(gameMaster?.id)) return;

    const found = players.find(
      (player) => player.id.toLowerCase() === defaultUser.toLowerCase(),
    );

    setValue("gameMaster", found);
  }, [players, gameMaster?.id, setValue]);

  useEffect(() => {
    if (isOneShot) {
      onExpandedChange(false);
    }
  }, [isOneShot, onExpandedChange]);

  useEffect(() => {
    if (
      startDate &&
      endDate &&
      DATE_REGEX.test(startDate) &&
      DATE_REGEX.test(endDate) &&
      endDate < startDate
    ) {
      setValue("endDate", startDate, { shouldDirty: true });
    }
  }, [startDate, endDate, setValue]);

  useEffect(() => {
    if (startDate && startHour && endDate && endHour) {
      void trigger(["endDate", "endHour"]);
    }
  }, [startDate, startHour, endDate, endHour, trigger]);

  const onSubmit = handleSubmit(async (formData) => {
    setSubmitError(null);

    const payload: CreateSessionLogPayload = {
      sessionName: formData.sessionName.trim(),
      description: formData.description ?? "",
      startTime: timeProvider.toUtcIso(
        composeLocalDateTime(formData.startDate, formData.startHour),
      ),
      endTime: timeProvider.toUtcIso(
        composeLocalDateTime(formData.endDate, formData.endHour),
      ),
      rpgSystem: {
        code: formData.rpgSystem!.code,
        name: formData.rpgSystem!.name,
      },
      gameMaster: formData.gameMaster
        ? { id: formData.gameMaster.id, name: formData.gameMaster.name }
        : null,
      players: formData.players.map((player) => ({
        id: player.id,
        name: player.name,
      })),
      adventureId: formData.isOneShot ? undefined : formData.adventureId,
      campaignId: formData.isOneShot ? undefined : formData.campaignId,
    };

    try {
      const response = await sessionLogService.createSessionLog(payload);

      if (response.success) {
        await queryClient.invalidateQueries({
          queryKey: ["playerSessionLogs"],
        });
        onClose();
      } else {
        setSubmitError(
          formatApiFailure(
            response.message,
            response.errors,
            "Failed to create session log.",
          ),
        );
      }
    } catch (error) {
      if (error instanceof HTTPError) {
        try {
          const body = (await error.response.clone().json()) as {
            message?: string;
            title?: string;
            errors?: unknown;
          };
          setSubmitError(
            formatApiFailure(
              body.message ?? body.title,
              body.errors,
              `Failed to create session log (HTTP ${error.response.status}).`,
            ),
          );
          return;
        } catch {
          setSubmitError(
            `Failed to create session log (HTTP ${error.response.status}).`,
          );
          return;
        }
      }

      setSubmitError(
        error instanceof Error && error.message
          ? error.message
          : "Failed to create session log.",
      );
    }
  });

  const gameMasterOption =
    gameMaster && isValidNonEmptyGuid(gameMaster.id)
      ? { value: gameMaster.id, label: gameMaster.name }
      : playerItems.find(
          (x) => x.value.toLowerCase() === defaultUser.toLowerCase(),
        );

  const gmIdLower = (gameMaster?.id ?? defaultUser).toLowerCase();

  return (
    <div className="grid w-full min-w-0 gap-y-3">
      <Input<SessionLogFormValues>
        label="Session Name"
        name="sessionName"
        control={control}
        required
        rules={{
          required: "Session name is required.",
          minLength: {
            value: 5,
            message: "Session name must be between 5 and 200 characters.",
          },
          maxLength: {
            value: 200,
            message: "Session name must be between 5 and 200 characters.",
          },
          validate: (value) =>
            (typeof value === "string" && value.trim().length >= 5) ||
            "Session name must be between 5 and 200 characters.",
        }}
      />

      <Input<SessionLogFormValues>
        label="Description"
        name="description"
        control={control}
        multiline
        rows={3}
        placeholder="Session description (optional)"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-lg border p-3 grid content-start gap-y-3">
          <Input<SessionLogFormValues>
            label="Start Date (local)"
            name="startDate"
            type="date"
            control={control}
            required
            rules={{
              required: "Start date is required.",
              validate: (value) =>
                (typeof value === "string" &&
                  DATE_REGEX.test(value) &&
                  !Number.isNaN(timeProvider.parseUtc(value))) ||
                "Start date is invalid.",
            }}
          />
          <div>
            <Controller
              name="startHour"
              control={control}
              rules={{
                required: "Start time is required.",
                validate: (value) =>
                  (typeof value === "string" && HALF_HOUR_SET.has(value)) ||
                  "Select a full or half hour (e.g. 18:00, 18:30).",
              }}
              render={({ field }) => (
                <HalfHourSelect
                  label="Start Time"
                  value={field.value}
                  onChange={field.onChange}
                  required
                />
              )}
            />
            {errors.startHour?.message && (
              <p className="mt-1 text-sm text-red-500">
                {errors.startHour.message}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-lg border p-3 grid content-start gap-y-3">
          <Input<SessionLogFormValues>
            label="End Date (local)"
            name="endDate"
            type="date"
            control={control}
            required
            rules={{
              required: "End date is required.",
              validate: (value, formValues) => {
                if (
                  typeof value !== "string" ||
                  !DATE_REGEX.test(value) ||
                  Number.isNaN(timeProvider.parseUtc(value))
                ) {
                  return "End date is invalid.";
                }
                return validateEndNotBeforeStart(formValues);
              },
            }}
          />
          <div>
            <Controller
              name="endHour"
              control={control}
              rules={{
                required: "End time is required.",
                validate: (value, formValues) => {
                  if (typeof value !== "string" || !HALF_HOUR_SET.has(value)) {
                    return "Select a full or half hour (e.g. 18:00, 18:30).";
                  }
                  return validateEndNotBeforeStart(formValues);
                },
              }}
              render={({ field }) => (
                <HalfHourSelect
                  label="End Time"
                  value={field.value}
                  onChange={field.onChange}
                  required
                />
              )}
            />
            {errors.endHour?.message && (
              <p className="mt-1 text-sm text-red-500">
                {errors.endHour.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <div>
        <Controller
          name="rpgSystem"
          control={control}
          rules={{
            required: "RPG system is required.",
            validate: (value) =>
              (!!value?.code && value.code.length >= 3) ||
              "RPG system is required.",
          }}
          render={({ field: { value, onChange } }) => (
            <Select
              label="RPG System"
              options={
                rpgSystems?.data.map<Item>((system) => ({
                  label: system.name,
                  value: system.code,
                })) ?? []
              }
              value={value ? { value: value.code, label: value.name } : null}
              onChange={(item) => {
                const selectedSystem: RpgSystem = {
                  code: item.value,
                  name: item.label,
                };
                onChange(selectedSystem);
              }}
            />
          )}
        />
        {errors.rpgSystem?.message && (
          <p className="mt-1 text-sm text-red-500">
            {errors.rpgSystem.message}
          </p>
        )}
      </div>

      <Toggle
        labelLeft="One-shot"
        labelRight="Adventure"
        checked={!isOneShot}
        onChange={() => {
          const nextIsOneShot = !isOneShot;
          setValue("isOneShot", nextIsOneShot, { shouldDirty: true });

          if (nextIsOneShot) {
            setValue("adventureId", undefined, { shouldValidate: true });
            setValue("campaignId", undefined, { shouldValidate: true });
            onExpandedChange(false);
          }
        }}
      />

      <input
        type="hidden"
        {...register("campaignId", {
          validate: (value, formValues) =>
            formValues.isOneShot ||
            isValidNonEmptyGuid(value) ||
            "Campaign is required in Adventure mode.",
        })}
      />
      <input
        type="hidden"
        {...register("adventureId", {
          validate: (value, formValues) =>
            formValues.isOneShot ||
            isValidNonEmptyGuid(value) ||
            "Adventure is required in Adventure mode.",
        })}
      />

      {!isOneShot && (
        <CampaignAdventureSelect
          setValue={setValue}
          fetchCampaigns={campaignService.fetchCampaigns}
          onExpandedChange={onExpandedChange}
          campaignError={errors.campaignId?.message}
          adventureError={errors.adventureId?.message}
        />
      )}

      <div>
        <Select
          label="Game Master"
          value={gameMasterOption}
          options={playerItems}
          disabled
        />
      </div>

      <div>
        <Controller
          name="players"
          control={control}
          rules={{
            validate: (value) =>
              (Array.isArray(value) &&
                value.some((player) => isValidNonEmptyGuid(player?.id))) ||
              "Select at least one player.",
          }}
          render={({ field: { value, onChange } }) => (
            <Select
              label="Players"
              options={playerItems.filter(
                (x) => x.value.toLowerCase() !== gmIdLower,
              )}
              value={(value ?? []).map((player) => ({
                value: player.id,
                label: player.name,
              }))}
              multi
              onChange={(items) => {
                const selectedPlayers: Player[] = items.map((item) => {
                  const existing = players.find(
                    (player) =>
                      player.id.toLowerCase() === item.value.toLowerCase(),
                  );
                  return existing ?? { id: guid(item.value), name: item.label };
                });
                onChange(selectedPlayers);
              }}
            />
          )}
        />
        {errors.players?.message && (
          <p className="mt-1 text-sm text-red-500">{errors.players.message}</p>
        )}
      </div>

      {submitError && <p className="text-sm text-red-500">{submitError}</p>}

      <Button
        label={isSubmitting ? "Sending..." : "Send session log"}
        onClick={onSubmit}
        disabled={isSubmitting}
      />
    </div>
  );
};

export default StatsForm;
