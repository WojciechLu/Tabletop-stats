import { useId } from "react";
import {
  useController,
  UseControllerProps,
  FieldValues,
} from "react-hook-form";

interface InputProps<T extends FieldValues> extends UseControllerProps<T> {
  label: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
}

const Input = <T extends FieldValues>({
  label,
  name,
  control,
  rules,
  type = "text",
  required = false,
  placeholder = "",
  multiline = false,
  rows = 3,
}: InputProps<T>) => {
  const { field, fieldState } = useController({ name, control, rules });
  const inputId = `${useId()}-${String(name).replace(/\./g, "-")}`;

  return (
    <div>
      <label
        htmlFor={inputId}
        className="block mb-1 text-sm font-medium text-heading"
      >
        {label}
      </label>
      {multiline ? (
        <textarea
          {...field}
          id={inputId}
          rows={rows}
          placeholder={placeholder}
          required={required}
          value={field.value ?? ""}
          className="bg-neutral-secondary-medium border border-default-medium text-heading text-sm rounded-base focus:ring-brand focus:border-brand block w-full px-3 py-2 shadow-xs placeholder:text-body"
        />
      ) : (
        <input
          {...field}
          type={type}
          id={inputId}
          placeholder={placeholder}
          required={required}
          value={field.value ?? ""}
          className="bg-neutral-secondary-medium border border-default-medium text-heading text-sm rounded-base focus:ring-brand focus:border-brand block w-full px-3 py-2 shadow-xs placeholder:text-body"
        />
      )}
      {fieldState.error?.message && (
        <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>
      )}
    </div>
  );
};

export default Input;
