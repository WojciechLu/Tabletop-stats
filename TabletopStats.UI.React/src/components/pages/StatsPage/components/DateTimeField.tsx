import { Control, Controller } from "react-hook-form";

import HalfHourSelect from "../../../common/HalfHourSelect";
import Input from "../../../common/Input";
import FieldError from "./FieldError";
import { FormRules } from "./sessionLogValidation";
import { SessionLogFormValues } from "./types";

type DateFieldName = "startDate" | "endDate";
type HourFieldName = "startHour" | "endHour";

interface DateTimeFieldProps {
  dateLabel: string;
  timeLabel: string;
  dateName: DateFieldName;
  timeName: HourFieldName;
  control: Control<SessionLogFormValues>;
  dateRules: FormRules;
  timeRules: FormRules;
}

const DateTimeField = ({
  dateLabel,
  timeLabel,
  dateName,
  timeName,
  control,
  dateRules,
  timeRules,
}: DateTimeFieldProps) => (
  <div className="rounded-lg border p-3 grid content-start gap-y-3">
    <Input<SessionLogFormValues>
      label={dateLabel}
      name={dateName}
      type="date"
      control={control}
      required
      rules={dateRules}
    />
    <Controller
      name={timeName}
      control={control}
      rules={timeRules}
      render={({ field, fieldState }) => (
        <div>
          <HalfHourSelect
            label={timeLabel}
            value={field.value}
            onChange={field.onChange}
            required
          />
          <FieldError message={fieldState.error?.message} />
        </div>
      )}
    />
  </div>
);

export default DateTimeField;
