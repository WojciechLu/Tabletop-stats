import { useMemo } from "react";
import { Control, Controller } from "react-hook-form";

import { Player } from "../../../../models/Player";
import { guid, sameGuid } from "../../../../models/types/Guid";
import Select, { Item } from "../../../common/Modal/Select/Select";
import FieldError from "./FieldError";
import { FormRules } from "./sessionLogValidation";
import { SessionLogFormValues } from "./types";

interface PlayersFieldProps {
  control: Control<SessionLogFormValues>;
  rules: FormRules;
  players: Player[];
  playerItems: Item[];
  excludedPlayerId?: string;
  loadError?: string;
}

const PlayersField = ({
  control,
  rules,
  players,
  playerItems,
  excludedPlayerId,
  loadError,
}: PlayersFieldProps) => {
  const options = useMemo(
    () =>
      playerItems.filter(
        (player) => !sameGuid(player.value, excludedPlayerId),
      ),
    [playerItems, excludedPlayerId],
  );

  return (
    <div>
      <Controller
        name="players"
        control={control}
        rules={rules}
        render={({ field: { value, onChange }, fieldState }) => (
          <Select
            label="Players"
            options={options}
            value={(value ?? []).map((player) => ({
              value: player.id,
              label: player.name,
            }))}
            multi
            onChange={(items) => {
              const selectedPlayers: Player[] = items.map((item) => {
                const existing = players.find((player) =>
                  sameGuid(player.id, item.value),
                );
                return existing ?? { id: guid(item.value), name: item.label };
              });
              onChange(selectedPlayers);
            }}
          />
        )}
      />
      <FieldError message={loadError} />
    </div>
  );
};

export default PlayersField;
