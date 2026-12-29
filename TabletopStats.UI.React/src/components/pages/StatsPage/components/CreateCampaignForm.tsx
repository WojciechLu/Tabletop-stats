import { useState } from "react";

import Button from "../../../common/Button";
import { CreateCampaignPayload } from "./types";
import { getErrorMessage } from "../../../../utils/apiError";

interface Props {
  onSubmit: (data: CreateCampaignPayload) => Promise<unknown>;
  onCancel: () => void;
}

const CreateCampaignForm = ({ onSubmit, onCancel }: Props) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!name.trim() || isPending) {
      if (!name.trim()) setError("Campaign name is required.");
      return;
    }

    setIsPending(true);
    setError(null);

    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
      });
    } catch (err) {
      setError(await getErrorMessage(err, "Failed to create Campaign."));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="grid gap-y-2 border-t pt-3">
      <h4 className="font-semibold">Create new Campaign</h4>

      <input
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Campaign name"
        className="w-full min-w-0 rounded-md border p-2"
      />

      <textarea
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Campaign description (optional)"
        rows={3}
        className="w-full min-w-0 rounded-md border p-2"
      />

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex flex-wrap gap-2">
        <Button
          label={isPending ? "Creating..." : "Create Campaign"}
          onClick={handleSubmit}
          disabled={isPending || !name.trim()}
        />
        <Button label="Cancel" onClick={onCancel} disabled={isPending} />
      </div>
    </div>
  );
};

export default CreateCampaignForm;
