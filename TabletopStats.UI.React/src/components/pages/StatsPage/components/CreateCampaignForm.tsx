import { useState } from "react";

import Button from "../../../common/Button";
import { CreateCampaignPayload } from "./types";

interface Props {
  onSubmit: (
    data: CreateCampaignPayload
  ) => Promise<unknown>;
  onCancel: () => void;
}

const CreateCampaignForm = ({
  onSubmit,
  onCancel,
}: Props) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!name.trim() || isPending) return;

    setIsPending(true);
    setError(null);

    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
      });
    } catch {
      setError("Failed to create Campaign.");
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

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          label={isPending ? "Creating..." : "Create Campaign"}
          onClick={handleSubmit}
        />
      </div>
    </div>
  );
};

export default CreateCampaignForm;