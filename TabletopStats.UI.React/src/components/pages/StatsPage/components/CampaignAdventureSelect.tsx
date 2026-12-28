import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { UseFormSetValue } from "react-hook-form";

import Select, { Item } from "../../../common/Modal/Select/Select";

import CreateAdventureForm from "./CreateAdventureForm";
import CampaignSelect from "./CampaignSelect";

import campaignService from "../../../../services/campaignService";

import {
  Adventure,
  Campaign,
  SessionLogFormValues,
} from "./types";

import { RpgSystem } from "../../../../models/RpgSystem";
import { guid } from "../../../../models/types/Guid";
import { SimpleName } from "../../../../models/SimpleName";
import { CREATE_ADVENTURE, CREATE_CAMPAIGN } from "../../../../constants/createSessionLogs";

interface Props {
  setValue: UseFormSetValue<SessionLogFormValues>;
  rpgSystem?: RpgSystem;
  fetchCampaigns: () => Promise<any>;
  onExpandedChange: (expanded: boolean) => void;
}


const CampaignAdventureSelect = ({
  setValue,
  rpgSystem,
  fetchCampaigns,
  onExpandedChange,
}: Props) => {
  const queryClient = useQueryClient();

  const [selectedCampaign, setSelectedCampaign] = useState<Item | null>(null);
  const [isCreatingAdventure, setIsCreatingAdventure] = useState(false);
  const [isCreatingCampaign, setIsCreatingCampaign] = useState(false);

  const { data: adventuresResponse } = useQuery({
    queryKey: ["fetchAdventures"],
    queryFn: campaignService.fetchAdventures,
  });

  const adventures: SimpleName[] =
    adventuresResponse?.data ?? [];

  const adventureOptions: Item[] = useMemo(
    () => [
      ...adventures.map((adventure) => ({
        label: adventure.name,
        value: adventure.id,
      })),
      {
        label: "+ Create new Adventure",
        value: CREATE_ADVENTURE,
      },
    ],
    [adventures]
  );

  useEffect(() => {
    onExpandedChange(isCreatingCampaign || isCreatingAdventure);
  }, [isCreatingCampaign, isCreatingAdventure, onExpandedChange]);

  const handleAdventureChange = (item: Item) => {
    if (item.value === CREATE_ADVENTURE) {
      setIsCreatingAdventure(true);
      setValue("adventureId", undefined);
      setValue("campaignId", guid(selectedCampaign?.value ?? ""));
      return;
    }

    const adventure = adventures.find(
      (value) => value.id === item.value
    );

    if (!adventure) return;

    setIsCreatingAdventure(false);
    setSelectedCampaign(
      adventuresResponse?.data
        ? selectedCampaign?.value === adventure.id
          ? selectedCampaign
          : null
        : null
    );

    setValue("adventureId", guid(adventure.id));
    setValue("campaignId", guid(adventure.id));
  };

  const handleCampaignChange = (campaign: Item | null) => {
    setSelectedCampaign(campaign);
    setIsCreatingCampaign(false);

    setValue("adventureId", undefined);
    setValue("campaignId", guid(campaign?.value ?? ""), {
      shouldDirty: true,
      shouldValidate: true,
    });

    setIsCreatingAdventure(false);

    if(campaign?.value === CREATE_CAMPAIGN){
      setIsCreatingCampaign(true)
    }
  };

  const handleAdventureCreated = async (adventure: Adventure) => {
    await queryClient.invalidateQueries({
      queryKey: ["fetchAdventures"],
    });

    setValue("adventureId", adventure.adventureId);
    setValue("campaignId", adventure.campaignId);

    setIsCreatingAdventure(false);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {/* CAMPAIGN */}
      <div className="min-w-0 rounded-lg border p-3 grid content-start gap-y-3">
        <div>
          <h3 className="font-semibold">Campaign</h3>
          <p className="text-sm text-gray-500">
            Select an existing Campaign or create a new one.
          </p>
        </div>

        <CampaignSelect
          fetchCampaigns={fetchCampaigns}
          onChange={handleCampaignChange}
        />
      </div>

      {/* ADVENTURE */}
      <div className="min-w-0 rounded-lg border p-3 grid content-start gap-y-3">
        <div>
          <h3 className="font-semibold">Adventure</h3>
          <p className="text-sm text-gray-500">
            Select an existing Adventure or create a new one.
          </p>
        </div>

        <Select
          label="Select Adventure"
          options={adventureOptions}
          onChange={handleAdventureChange}
          disabled={!selectedCampaign}
        />

        {isCreatingAdventure && (
          <CreateAdventureForm
            rpgSystem={rpgSystem}
            campaign={selectedCampaign}
            onSubmit={campaignService.createAdventure}
            onCreated={handleAdventureCreated}
            onCancel={() => setIsCreatingAdventure(false)}
          />
        )}
      </div>
    </div>
  );
};

export default CampaignAdventureSelect;
