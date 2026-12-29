import { useState } from "react";

import Button from "../../../common/Button";

import {
  Adventure,
  CreateAdventurePayload,
} from "./types";
import { Item } from "../../../common/Modal/Select/MultiSelect";
import { guid } from "../../../../models/types/Guid";
import { ApiResponse } from "../../../../models/ApiResponse";
import campaignService from "../../../../services/campaignService";
import { useQuery } from "@tanstack/react-query";
import { SimpleName } from "../../../../models/SimpleName";

interface Props {
  onSubmit: (payload: CreateAdventurePayload) => Promise<ApiResponse<boolean>>;
  onChange: (item: Item) => void
  onCancel: () => void;
  campaign: Item | null
}

const CreateAdventureForm = ({
  onSubmit,
  onChange,
  onCancel,
  campaign,
}: Props) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  
  const { refetch } = useQuery({
    queryKey: ["fetchAdventures"],
    queryFn: campaignService.fetchAdventures,
  });

  const handleSubmit = async () => {
    if (!name.trim() || isPending || !campaign || !campaign.value) return;

    setIsPending(true);
    setError(null);

    try {
      const result = await onSubmit({
        name: name.trim(),
        description: description.trim(),
        campaignId: guid(campaign.value),
      });
      
      
      if (!result.success) return;
  
      const refreshedData = await refetch();
  
      const updatedCampaigns: SimpleName[] =
        refreshedData.data?.data ?? [];
  
      const createdAdventure = updatedCampaigns.find(
        (campaign) => campaign.name === name.trim()
      );
  
      if (!createdAdventure) return;
  
      const selected: Item = {
        label: createdAdventure.name,
        value: createdAdventure.id,
      };
      onChange(selected);
    } catch {
      setError("Failed to create Adventure.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="grid gap-y-2 border-t pt-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Create new Adventure</h3>
      </div>

      <div className="grid gap-y-1">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Adventure name"
          className="w-full min-w-0 rounded-md border p-2"
        />
      </div>

      <div className="grid gap-y-1">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Adventure description (optional)"
          rows={3}
          className="w-full min-w-0 rounded-md border p-2"
        />
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}


      <div className="flex flex-wrap gap-2">
        <Button
        label={isPending ? "Creating..." : "Create Adventure"}
        onClick={handleSubmit}
        />
      </div>
    </div>
  );
};

export default CreateAdventureForm;
