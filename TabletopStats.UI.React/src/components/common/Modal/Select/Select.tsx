import MultiSelect from "./MultiSelect";
import SingleSelect from "./SingleSelect";

export interface Item {
  value: string;
  label: string;
}

interface SelectProps {
  label: string;
  options: Item[];
  value?: Item | null;
  multi?: boolean;
  disabled?: boolean;
  onChange: (...event: any[]) => void;
}

const Select = ({
  label,
  options,
  value,
  multi,
  disabled = false,
  onChange,
}: SelectProps) => {
  return multi ? (
    <MultiSelect
      label={label}
      options={options}
      onChange={onChange}
      disabled={disabled}
    />
  ) : (
    <SingleSelect
      label={label}
      options={options}
      value={value}
      onChange={onChange}
      disabled={disabled}
    />
  );
};

export default Select;