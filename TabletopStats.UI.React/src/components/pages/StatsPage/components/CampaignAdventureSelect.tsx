import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { UseFormSetValue } from "react-hook-form";

import Select, { Item } from "../../../common/Modal/Select/Select";

import CreateAdventureForm from "./CreateAdventureForm";
import CampaignSelect from "./CampaignSelect";

import campaignService from "../../../../services/campaignService";

import { SessionLogFormValues } from "./types";

import { guid } from "../../../../models/types/Guid";
import { SimpleName } from "../../../../models/SimpleName";
import { ApiResponse } from "../../../../models/ApiResponse";
import { CREATE_ADVENTURE, CREATE_CAMPAIGN } from "../../../../constants/createSessionLogs";
import sessionLogService from "../../../../services/sessionLogService";

interface Props {
  setValue: UseFormSetValue<SessionLogFormValues>;
  fetchCampaigns: () => Promise<ApiResponse<SimpleName[]>>;
  onExpandedChange: (expanded: boolean) => void;
  campaignError?: string;
  adventureError?: string;
}

const CampaignAdventureSelect = ({
  setValue,
  fetchCampaigns,
  onExpandedChange,
  campaignError,
  adventureError,
}: Props) => {
  const [selectedCampaign, setSelectedCampaign] = useState<Item | null>(null);
  const [selectedAdventure, setSelectedAdventure] = useState<Item | null>(null);
  const [isCreatingAdventure, setIsCreatingAdventure] = useState(false);
  const [isCreatingCampaign, setIsCreatingCampaign] = useState(false);

  const { data: adventuresResponse } = useQuery({
    queryKey: ["fetchAdventures"],
    queryFn: campaignService.fetchAdventures,
  });

  const adventures: SimpleName[] = useMemo(
    () => adventuresResponse?.data ?? [],
    [adventuresResponse],
  );

  const adventureOptions: Item[] = useMemo(() => {
    const selectedCampaignId = selectedCampaign?.value?.toLowerCase();
    const matchingAdventures = selectedCampaignId
      ? adventures.filter(
          (adventure) =>
            !adventure.campaignId ||
            adventure.campaignId.toLowerCase() === selectedCampaignId,
        )
      : [];

    return [
      ...matchingAdventures.map((adventure) => ({
        label: adventure.name,
        value: adventure.id,
      })),
      {
        label: "+ Create new Adventure",
        value: CREATE_ADVENTURE,
      },
    ];
  }, [adventures, selectedCampaign]);

  useEffect(() => {
    onExpandedChange(isCreatingCampaign || isCreatingAdventure);
  }, [isCreatingCampaign, isCreatingAdventure, onExpandedChange]);

  useEffect(() => {
    return () => onExpandedChange(false);
  }, [onExpandedChange]);

  const handleAdventureChange = (item: Item) => {
    if (item.value === CREATE_ADVENTURE) {
      setIsCreatingAdventure(true);
      setSelectedAdventure(null);
      setValue("adventureId", undefined, {
        shouldDirty: true,
        shouldValidate: true,
      });
      if (selectedCampaign) {
        setValue("campaignId", guid(selectedCampaign.value), {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
      return;
    }

    const adventure = adventureOptions.find(
      (option) =>
        option.value !== CREATE_ADVENTURE &&
        option.value.toLowerCase() === item.value.toLowerCase(),
    );

    if (!adventure || !selectedCampaign) return;

    setIsCreatingAdventure(false);
    setSelectedAdventure(adventure);

    setValue("adventureId", guid(adventure.value), {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("campaignId", guid(selectedCampaign.value), {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleCampaignChange = (campaign: Item | null) => {
    const isRealCampaign =
      campaign !== null &&
      campaign.value !== "" &&
      campaign.value !== CREATE_CAMPAIGN;

    setIsCreatingCampaign(!isRealCampaign);
    setSelectedCampaign(isRealCampaign ? campaign : null);
    setSelectedAdventure(null);
    setIsCreatingAdventure(false);

    setValue("campaignId", isRealCampaign ? guid(campaign.value) : undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
    setValue("adventureId", undefined, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
        {campaignError && (
          <p className="text-sm text-red-500">{campaignError}</p>
        )}
      </div>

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
          value={selectedAdventure}
          onChange={handleAdventureChange}
          disabled={!selectedCampaign}
        />
        {adventureError && (
          <p className="text-sm text-red-500">{adventureError}</p>
        )}

        {isCreatingAdventure && selectedCampaign && (
          <CreateAdventureForm
            campaign={selectedCampaign}
            onSubmit={sessionLogService.createAdventure}
            onChange={handleAdventureChange}
            onCancel={() => setIsCreatingAdventure(false)}
          />
        )}
      </div>
    </div>
  );
};

export default CampaignAdventureSelect;
