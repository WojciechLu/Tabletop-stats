import { useMemo } from "react";
import { Control, Controller } from "react-hook-form";

import { RpgSystem } from "../../../../models/RpgSystem";
import Select, { Item } from "../../../common/Modal/Select/Select";
import FieldError from "./FieldError";
import { FormRules } from "./sessionLogValidation";
import { SessionLogFormValues } from "./types";

interface RpgSystemFieldProps {
  control: Control<SessionLogFormValues>;
  rules: FormRules;
  rpgSystems: RpgSystem[];
  loadError?: string;
}

const RpgSystemField = ({
  control,
  rules,
  rpgSystems,
  loadError,
}: RpgSystemFieldProps) => {
  const options = useMemo<Item[]>(
    () =>
      rpgSystems.map((system) => ({
        label: system.name,
        value: system.code,
      })),
    [rpgSystems],
  );

  return (
    <div>
      <Controller
        name="rpgSystem"
        control={control}
        rules={rules}
        render={({ field: { value, onChange } }) => (
          <Select
            label="RPG System"
            options={options}
            value={value ? { value: value.code, label: value.name } : null}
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
      <FieldError message={loadError} />
    </div>
  );
};

export default RpgSystemField;
