import * as React from "react";
import Select from "react-select";

interface MultiSelectProps {
  options: { label: string; value: string }[];
  label?: string;
  text?: string;
  search?: "local" | "global";
  value: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
}

const MultiSelect: React.FC<MultiSelectProps> = ({
  options,
  label,
  text,
  search,
  value,
  onChange,
  placeholder,
}) => {
  return (
    <div className="multiselect">
      {label && <label className="label">{label}</label>}
      {text && <p className="helper-text">{text}</p>}
      <Select
        isMulti
        options={options}
        value={options.filter((option) => value.includes(option.value))}
        onChange={(selectedOptions) =>
          onChange((selectedOptions as any[]).map((option) => option.value))
        }
        placeholder={placeholder}
        isSearchable={search === "global"}
        classNamePrefix="custom-select"
      />
    </div>
  );
};

export { MultiSelect };
