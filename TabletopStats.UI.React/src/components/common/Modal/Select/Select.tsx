import MultiSelect from "./MultiSelect";
import SingleSelect from "./SingleSelect";

export interface Item {
  value: string;
  label: string;
}

interface BaseSelectProps {
  label: string;
  options: Item[];
  disabled?: boolean;
}

interface SingleSelectWrapperProps extends BaseSelectProps {
  multi?: false;
  value?: Item | null;
  onChange?: (item: Item) => void;
}

interface MultiSelectWrapperProps extends BaseSelectProps {
  multi: true;
  value?: Item[];
  onChange?: (items: Item[]) => void;
}

type SelectProps = SingleSelectWrapperProps | MultiSelectWrapperProps;

const Select = (props: SelectProps) => {
  const { label, options, disabled = false } = props;

  if (props.multi) {
    return (
      <MultiSelect
        label={label}
        options={options}
        value={props.value}
        onChange={props.onChange ?? (() => {})}
        disabled={disabled}
      />
    );
  }

  return (
    <SingleSelect
      label={label}
      options={options}
      value={props.value}
      onChange={props.onChange ?? (() => {})}
      disabled={disabled}
    />
  );
};

export default Select;
