import { useId } from "react";
import { HALF_HOUR_OPTIONS } from "../../utils/time";

interface HalfHourSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
}

const HalfHourSelect = ({
  label,
  value,
  onChange,
  placeholder = "Select time",
  required = false,
  disabled = false,
}: HalfHourSelectProps) => {
  const id = useId();

  return (
    <div>
      <label
        htmlFor={id}
        className="block mb-1 text-sm font-medium text-heading"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        required={required}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="bg-neutral-secondary-medium border border-default-medium text-heading text-sm rounded-base focus:ring-brand focus:border-brand block w-full px-3 py-2 shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {HALF_HOUR_OPTIONS.map((time) => (
          <option key={time} value={time}>
            {time}
          </option>
        ))}
      </select>
    </div>
  );
};

export default HalfHourSelect;
