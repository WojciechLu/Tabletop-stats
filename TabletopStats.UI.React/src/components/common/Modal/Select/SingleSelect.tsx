import { useEffect, useRef, useState } from "react";

export interface Item {
  value: string;
  label: string;
}

interface SingleSelectProps {
  label: string;
  options: Item[];
  value?: Item | null;
  disabled?: boolean;
  onChange?: (item: Item) => void;
}

const SELECT_OPEN_EVENT = "custom-select-open";

const SingleSelect = ({
  label,
  options,
  value,
  disabled,
  onChange,
}: SingleSelectProps) => {
  const [selected, setSelected] = useState<Item | null>(value ?? null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const selectRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    setSelected(value ?? null);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        selectRef.current &&
        !selectRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setSearch("");
      }
    };

    const handleOtherSelectOpen = () => {
      setOpen(false);
      setSearch("");
    };

    document.addEventListener("mousedown", handleClickOutside);

    window.addEventListener(SELECT_OPEN_EVENT, handleOtherSelectOpen);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);

      window.removeEventListener(SELECT_OPEN_EVENT, handleOtherSelectOpen);
    };
  }, []);

  const toggleDropdown = () => {
    if (!open) {
      window.dispatchEvent(new CustomEvent(SELECT_OPEN_EVENT));
      setOpen(true);
    } else {
      setOpen(false);
      setSearch("");
    }
  };

  const toggleItem = (item: Item) => {
    setSelected(item);
    onChange?.(item);
    setOpen(false);
    setSearch("");
  };

  const filteredOptions = options.filter((item) =>
    item.label.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div ref={selectRef}>
      <div className="max-w-6xl mx-auto">
        <div className="relative">
          <button
            type="button"
            disabled={disabled}
            onClick={toggleDropdown}
            className={`inline-flex justify-between w-full rounded px-2 py-2 text-base border ${
              disabled
                ? "bg-gray-200 text-gray-400 border-gray-200 cursor-not-allowed"
                : "bg-gray-50 text-stone-500 border-stone-300 cursor-pointer"
            }`}
          >
            <span>{selected ? selected.label : label}</span>
            <span>▼</span>
          </button>

          {open && (
            <div className="absolute z-10 w-full rounded bg-white border border-gray-300">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${label.toLowerCase()}`}
                className="w-full px-4 py-2 border-b"
              />

              <div className="max-h-60 overflow-y-auto">
                {filteredOptions.map((item) => (
                  <div
                    key={item.value}
                    onClick={() => toggleItem(item)}
                    className={`flex items-center gap-2 px-4 py-2 cursor-pointer ${
                      selected?.value === item.value ? "bg-gray-200" : ""
                    }`}
                  >
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SingleSelect;
