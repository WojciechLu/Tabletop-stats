import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import Select, { Item } from "../../../common/Modal/Select/Select";

import CreateCampaignForm from "./CreateCampaignForm";
import { Campaign, CreateCampaignPayload } from "./types";
import { SimpleName } from "../../../../models/SimpleName";
import sessionLogService from "../../../../services/sessionLogService";
import { CREATE_CAMPAIGN } from "../../../../constants/createSessionLogs";

interface Props {
  onChange: (campaign: Item | null) => void;
  fetchCampaigns: () => Promise<any>;
}

const CampaignSelect = ({
  onChange,
  fetchCampaigns,
}: Props) => {
  const [isCreating, setIsCreating] = useState(false);
  const [createdCampaingName, setCreatedCampaingName] = useState<string>(); 
  const [selectedCampaign, setSelectedCampaign] = useState<Item | null>(null);

  const { data, refetch } = useQuery({
    queryKey: ["fetchCampaigns"],
    queryFn: fetchCampaigns,
  });

  const campaigns: SimpleName[] = data?.data ?? [];

  const options: Item[] = useMemo(
    () => [
      ...campaigns?.map((campaign) => ({
        label: campaign.name,
        value: campaign.id,
      })),
      {
        label: "+ Create new Campaign",
        value: CREATE_CAMPAIGN,
      },
    ],
    [campaigns],
  );

  const handleChange = (item: Item) => {
    if (item.value === CREATE_CAMPAIGN) {
      setIsCreating(true);
      setSelectedCampaign(null);
      onChange(item);
      return;
    }

    const campaign =
      options.find((value) => value.value === item.value) ?? null;

    setSelectedCampaign(campaign);
    setIsCreating(false);
    onChange(campaign);
  };

  const handleCreate = async (payload: CreateCampaignPayload) => {
    const result = await sessionLogService.createCampaign(payload);

    if (!result.success) return;

    const refreshedData = await refetch();

    const updatedCampaigns: SimpleName[] =
      refreshedData.data?.data ?? [];

    const createdCampaign = updatedCampaigns.find(
      (campaign) => campaign.name === payload.name,
    );

    if (!createdCampaign) return;

    const selected: Item = {
      label: createdCampaign.name,
      value: createdCampaign.id,
    };

    setSelectedCampaign(selected);
    setIsCreating(false);
    onChange(selected);
  };

  return (
    <div className="grid gap-y-2">
      <Select
        label="Select Campaign"
        options={options}
        value={selectedCampaign}
        onChange={handleChange}
      />

      {isCreating && (
        <CreateCampaignForm
          onSubmit={handleCreate}
          onCancel={() => {
            setIsCreating(false);
          }}
        />
      )}
    </div>
  );
};

export default CampaignSelect;
