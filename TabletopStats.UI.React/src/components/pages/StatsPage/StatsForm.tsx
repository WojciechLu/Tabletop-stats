import { useController, useForm } from "react-hook-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import Input from "../../common/Input";
import Select, { Item } from "../../common/Modal/Select/Select";
import Toggle from "../../common/Toggle";
import Button from "../../common/Button";

import dictionaryService from "../../../services/dictionaryService";
import campaignService from "../../../services/campaignService";
import accountService from "../../../services/accountService";
import sessionLogService from "../../../services/sessionLogService";

import CampaignAdventureSelect from "./components/CampaignAdventureSelect";
import DateTimeField from "./components/DateTimeField";
import PlayersField from "./components/PlayersField";
import RpgSystemField from "./components/RpgSystemField";
import {
  CreateSessionLogPayload,
  SessionLogFormValues,
} from "./components/types";
import {
  adventureIdRules,
  campaignIdRules,
  endDateRules,
  endHourRules,
  playersRules,
  rpgSystemRules,
  sessionNameRules,
  startDateRules,
  startHourRules,
} from "./components/sessionLogValidation";
import { useEffect, useMemo, useState } from "react";
import { Player } from "../../../models/Player";
import { defaultUser } from "../../../constants/hardcodedUser";
import { sameGuid } from "../../../models/types/Guid";
import {
  composeLocalDateTime,
  timeProvider,
} from "../../../utils/time";
import { formatApiFailure, getErrorMessage } from "../../../utils/apiError";

interface StatsFormProps {
  onExpandedChange: (expanded: boolean) => void;
  onClose: () => void;
}

const REFERENCE_DATA_STALE_TIME = 5 * 60 * 1000;

const StatsForm = ({ onExpandedChange, onClose }: StatsFormProps) => {
  const queryClient = useQueryClient();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [todayLocal] = useState(() => timeProvider.todayLocal());

  const { data: rpgSystemsResponse, isError: isRpgSystemsError } = useQuery({
    queryKey: ["fetchRpgSystems"],
    queryFn: () => dictionaryService.fetchRpgSystems(""),
    staleTime: REFERENCE_DATA_STALE_TIME,
  });
  const { data: playersResponse, isError: isPlayersError } = useQuery({
    queryKey: ["fetchAllPlayers"],
    queryFn: () => accountService.fetchAllAccounts(),
    staleTime: REFERENCE_DATA_STALE_TIME,
  });

  const {
    handleSubmit,
    control,
    watch,
    setValue,
    trigger,
    formState: { isSubmitting },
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
    },
  });

  const { fieldState: campaignFieldState } = useController({
    name: "campaignId",
    control,
    rules: campaignIdRules,
  });
  const { fieldState: adventureFieldState } = useController({
    name: "adventureId",
    control,
    rules: adventureIdRules,
  });

  const isOneShot = watch("isOneShot");
  const startDate = watch("startDate");
  const startHour = watch("startHour");
  const endDate = watch("endDate");
  const endHour = watch("endHour");

  const players: Player[] = useMemo(
    () => playersResponse?.data ?? [],
    [playersResponse],
  );
  const rpgSystems = useMemo(
    () => rpgSystemsResponse?.data ?? [],
    [rpgSystemsResponse],
  );
  const playerItems: Item[] = useMemo(
    () =>
      players.map((player) => ({
        label: player.name,
        value: player.id,
      })),
    [players],
  );
  const defaultGameMaster = useMemo(
    () => players.find((player) => sameGuid(player.id, defaultUser)),
    [players],
  );
  const gameMasterOption = defaultGameMaster
    ? { value: defaultGameMaster.id, label: defaultGameMaster.name }
    : undefined;
  const excludedGameMasterId = defaultGameMaster?.id ?? defaultUser;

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
      gameMaster: defaultGameMaster
        ? { id: defaultGameMaster.id, name: defaultGameMaster.name }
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
      setSubmitError(
        await getErrorMessage(error, "Failed to create session log."),
      );
    }
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid w-full min-w-0 gap-y-3"
    >
      <Input<SessionLogFormValues>
        label="Session Name"
        name="sessionName"
        control={control}
        required
        rules={sessionNameRules}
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
        <DateTimeField
          dateLabel="Start Date (local)"
          timeLabel="Start Time"
          dateName="startDate"
          timeName="startHour"
          control={control}
          dateRules={startDateRules}
          timeRules={startHourRules}
        />
        <DateTimeField
          dateLabel="End Date (local)"
          timeLabel="End Time"
          dateName="endDate"
          timeName="endHour"
          control={control}
          dateRules={endDateRules}
          timeRules={endHourRules}
        />
      </div>

      <RpgSystemField
        control={control}
        rules={rpgSystemRules}
        rpgSystems={rpgSystems}
        loadError={
          isRpgSystemsError ? "Failed to load RPG systems." : undefined
        }
      />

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
          }
        }}
      />

      {!isOneShot && (
        <CampaignAdventureSelect
          setValue={setValue}
          fetchCampaigns={campaignService.fetchCampaigns}
          onExpandedChange={onExpandedChange}
          campaignError={campaignFieldState.error?.message}
          adventureError={adventureFieldState.error?.message}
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

      <PlayersField
        control={control}
        rules={playersRules}
        players={players}
        playerItems={playerItems}
        excludedPlayerId={excludedGameMasterId}
        loadError={isPlayersError ? "Failed to load players." : undefined}
      />

      {submitError && <p className="text-sm text-red-500">{submitError}</p>}

      <Button
        label={isSubmitting ? "Sending..." : "Send session log"}
        type="submit"
        disabled={isSubmitting}
      />
    </form>
  );
};

export default StatsForm;
