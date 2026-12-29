import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import Button from "../../../common/Button";

import { CreateAdventurePayload } from "./types";
import { Item } from "../../../common/Modal/Select/Select";
import { guid } from "../../../../models/types/Guid";
import { ApiResponse } from "../../../../models/ApiResponse";
import campaignService from "../../../../services/campaignService";
import { SimpleName } from "../../../../models/SimpleName";
import { getErrorMessage } from "../../../../utils/apiError";

interface Props {
  onSubmit: (payload: CreateAdventurePayload) => Promise<ApiResponse<boolean>>;
  onChange: (item: Item) => void;
  onCancel: () => void;
  campaign: Item | null;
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
  const queryClient = useQueryClient();

  const handleSubmit = async () => {
    if (!campaign || !campaign.value) {
      setError("Select a Campaign before creating an Adventure.");
      return;
    }
    if (!name.trim()) {
      setError("Adventure name is required.");
      return;
    }
    if (isPending) return;

    setIsPending(true);
    setError(null);

    try {
      const result = await onSubmit({
        name: name.trim(),
        description: description.trim(),
        campaignId: guid(campaign.value),
      });

      if (!result.success) {
        setError(result.message || "Failed to create Adventure.");
        return;
      }

      await queryClient.invalidateQueries({ queryKey: ["fetchAdventures"] });
      const refreshedData = await queryClient.fetchQuery({
        queryKey: ["fetchAdventures"],
        queryFn: campaignService.fetchAdventures,
      });
      const updatedAdventures: SimpleName[] = refreshedData.data ?? [];
      const normalizedName = name.trim().toLowerCase();
      const campaignIdLower = campaign.value.toLowerCase();

      const createdAdventure = [...updatedAdventures]
        .reverse()
        .find(
          (adventure) =>
            adventure.name.trim().toLowerCase() === normalizedName &&
            adventure.campaignId?.toLowerCase() === campaignIdLower,
        );

      if (!createdAdventure) {
        setError(
          "Adventure was created, but it could not be found in the list. Please select it manually.",
        );
        return;
      }

      const selected: Item = {
        label: createdAdventure.name,
        value: createdAdventure.id,
      };
      onChange(selected);
    } catch (err) {
      setError(await getErrorMessage(err, "Failed to create Adventure."));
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
          disabled={isPending || !name.trim() || !campaign}
        />
        <Button label="Cancel" onClick={onCancel} disabled={isPending} />
      </div>
    </div>
  );
};

export default CreateAdventureForm;
