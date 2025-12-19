import { useState } from "react";

export default function CustomDropdown({
  options,
  label,
  onChange,
  name,
  value,
}) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (option) => {
    setIsOpen(false);

    // ✅ Create synthetic event for handleChange compatibility
    if (onChange) {
      onChange({
        target: {
          name: name,
          value: option,
          type: "select-one",
        },
      });
    }
  };

  return (
    <div className="relative inline-block w-full">
      <button
        type="button"
        className="w-full border border-black bg-white text-gray-700 p-2 rounded focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300 flex justify-between items-center"
        onClick={() => setIsOpen(!isOpen)}
      >
        {value || `Select ${label}`}
        <span className="ml-2">▼</span>
      </button>

      {isOpen && (
        <div className="absolute mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto transition-all duration-200 ease-in-out">
          {options.map((option, index) => (
            <div
              key={index}
              onClick={() => handleSelect(option)}
              className="p-2 hover:bg-blue-100 cursor-pointer text-gray-700"
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
