import { useForm, Controller } from "react-hook-form";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { SessionLog } from "../../../models/SessionLog";
import { RpgSystem } from "../../../models/RpgSystem";

import Input from "../../common/Input";
import Select, { Item } from "../../common/Modal/Select/Select";
import Toggle from "../../common/Toggle";
import Button from "../../common/Button";

import dictionaryService from "../../../services/dictionaryService";
import campaignService from "../../../services/campaignService";

import CampaignAdventureSelect from "./components/CampaignAdventureSelect";
import { useEffect, useMemo, useState } from "react";
import accountService from "../../../services/accountService";
import { Player } from "../../../models/Player";
import { defaultUser } from "../../../constants/hardcodedUser";
import { guid } from "../../../models/types/Guid";

interface StatsFormProps {
  onExpandedChange: (expanded: boolean) => void;
}

const StatsForm = ({ onExpandedChange }: StatsFormProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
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
    formState: { errors },
  } = useForm<SessionLog>({
    defaultValues: {
      sessionName: "",
      description: "",
      isOneShot: true,
      players: [],
      duration: "",
      startTime: "",
      endTime: "",
    },
  });

  const isOneShot = watch("isOneShot");
  const gameMaster = watch("gameMaster");

  const players: Player[] = playersResponse?.data ?? [];
  const playerItems: Item[] = useMemo(
    () => [
      ...players.map((adventure) => ({
        label: adventure.name,
        value: adventure.id,
      })),
    ],
    [players],
  );
  useEffect(() => {
    var gameMasterItem = playerItems.find(
      (x) => x.value.toUpperCase() == defaultUser.toString().toUpperCase(),
    );
    if (
      gameMasterItem?.value != gameMaster?.id &&
      gameMasterItem?.value &&
      gameMasterItem.label
    ) {
      var gameMasterPlayer: Player = {
        id: guid(gameMasterItem?.value),
        name: gameMasterItem?.label,
      };
      setValue("gameMaster", gameMasterPlayer);
    }
  }, [playerItems]);

  useEffect(() => {
    if (isOneShot) {
      setIsExpanded(false);
    }
  }, [isOneShot]);

  useEffect(() => {
    if (isOneShot) {
      onExpandedChange(false);
    }
  }, [isOneShot, onExpandedChange]);

  const onSubmit = handleSubmit((formData) => {
    console.log(formData);
  });

  return (
    <div className="grid w-full min-w-0 gap-y-3">
      <Input
        label="Session Name"
        {...register("sessionName")}
        control={control}
      />

      <Controller
        name="rpgSystem"
        control={control}
        render={({ field: { onChange } }) => (
          <Select
            label="RPG System"
            options={
              rpgSystems?.data.map<Item>((system) => ({
                label: system.name,
                value: system.code,
              })) ?? []
            }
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

      <Toggle
        labelLeft="One-shot"
        labelRight="Adventure"
        checked={!isOneShot}
        onChange={() => {
          setValue("isOneShot", !isOneShot);

          if (isOneShot) {
            return;
          }

          setValue("adventureId", undefined);
          setValue("campaignId", undefined);
        }}
      />

      {!isOneShot && (
        <CampaignAdventureSelect
          setValue={setValue}
          fetchCampaigns={campaignService.fetchCampaigns}
          onExpandedChange={onExpandedChange}
        />
      )}

      <Select
        label="Game Master"
        value={playerItems.find(
          (x) => x.value.toUpperCase() == defaultUser.toString().toUpperCase(),
        )}
        options={playerItems}
        disabled
      />
      <Select label="Players" options={playerItems} multi/>

      <Button label="Send session log" onClick={onSubmit} />
    </div>
  );
};

export default StatsForm;
