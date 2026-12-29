import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import Select, { Item } from "../../../common/Modal/Select/Select";

import CreateCampaignForm from "./CreateCampaignForm";
import { CreateCampaignPayload } from "./types";
import { SimpleName } from "../../../../models/SimpleName";
import { ApiResponse } from "../../../../models/ApiResponse";
import sessionLogService from "../../../../services/sessionLogService";
import { CREATE_CAMPAIGN } from "../../../../constants/createSessionLogs";

interface Props {
  onChange: (campaign: Item | null) => void;
  fetchCampaigns: () => Promise<ApiResponse<SimpleName[]>>;
  onCancelCreate?: () => void;
}

const CampaignSelect = ({
  onChange,
  fetchCampaigns,
  onCancelCreate,
}: Props) => {
  const [isCreating, setIsCreating] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Item | null>(null);

  const { data, refetch } = useQuery({
    queryKey: ["fetchCampaigns"],
    queryFn: fetchCampaigns,
  });

  const campaigns: SimpleName[] = useMemo(() => data?.data ?? [], [data]);

  const options: Item[] = useMemo(
    () => [
      ...campaigns.map((campaign) => ({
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
      onChange(null);
      return;
    }

    const campaign =
      options.find(
        (value) =>
          value.value !== CREATE_CAMPAIGN &&
          value.value.toLowerCase() === item.value.toLowerCase(),
      ) ?? null;

    setSelectedCampaign(campaign);
    setIsCreating(false);
    onChange(campaign);
  };

  const handleCreate = async (payload: CreateCampaignPayload) => {
    const result = await sessionLogService.createCampaign(payload);

    if (!result.success) {
      throw new Error(result.message || "Failed to create Campaign.");
    }

    const refreshedData = await refetch();

    const updatedCampaigns: SimpleName[] = refreshedData.data?.data ?? [];

    const normalizedName = payload.name.trim().toLowerCase();
    const createdCampaign = [...updatedCampaigns]
      .reverse()
      .find((campaign) => campaign.name.trim().toLowerCase() === normalizedName);

    if (!createdCampaign) {
      throw new Error(
        result.message ||
          "Campaign was created, but it could not be found in the list. Please select it manually.",
      );
    }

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
            onCancelCreate?.();
          }}
        />
      )}
    </div>
  );
};

export default CampaignSelect;
