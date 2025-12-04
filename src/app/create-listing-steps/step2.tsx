import React, { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';

interface RentalDetailsProps {
  setActiveStep: (step: number) => void;
  monthlyPrice: string;
  setMonthlyPrice: (price: string) => void;
  startDate: string;
  setStartDate: (date: string) => void;
  leaseDuration: string;
  setLeaseDuration: (duration: string) => void;
}

// Custom dropdown component
const CustomDropdown = ({
  options,
  value,
  onChange,
  className = ""
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);

  const selectedOption = options.find(option => option.value === value);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <div
        className="
          bg-white 
          border 
          border-gray-200 
          rounded-lg 
          p-3 
          text-sm 
          font-medium 
          text-gray-700 
          cursor-pointer 
          flex 
          justify-between 
          items-center
        "
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{selectedOption?.label || "Select"}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5 text-gray-500"
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </div>

      {isOpen && (
        <div
          className="
            absolute 
            z-10 
            mt-1 
            w-full 
            bg-white 
            border 
            border-gray-200 
            rounded-lg 
            shadow-lg 
            max-h-60 
            overflow-auto
          "
        >
          {options.map((option) => (
            <div
              key={option.value}
              className="
                p-3 
                hover:bg-gray-100 
                cursor-pointer 
                text-sm 
                font-medium
              "
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const RentalDetails: React.FC<RentalDetailsProps> = ({
  setActiveStep,
  monthlyPrice,
  setMonthlyPrice,
  startDate,
  setStartDate,
  leaseDuration,
  setLeaseDuration,
}) => {
  // ⬇️ Helpers
  const getNextMonthDate = () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 1);
  };

  const nextMonthDate = getNextMonthDate();
  const defaultMonth = (nextMonthDate.getMonth() + 1).toString().padStart(2, '0');
  const defaultYear = nextMonthDate.getFullYear().toString();

  const [month, setMonth] = useState(defaultMonth);
  const [day, setDay] = useState('01');
  const [year, setYear] = useState(defaultYear);

  const [dayOption, setDayOption] = useState<{ value: string; label: string }[]>([]);
  const priceInputRef = useRef<HTMLInputElement>(null);

  const isPastDate = (selectedMonth: string, selectedDay: string, selectedYear: string) => {
    const selectedDate = new Date(parseInt(selectedYear), parseInt(selectedMonth) - 1, parseInt(selectedDay));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate < today;
  };

  const handleDateChange = (selectedMonth: string, selectedDay: string, selectedYear: string) => {
    if (isPastDate(selectedMonth, selectedDay, selectedYear)) {
      toast("Please select a future date for your rental start date.", {
        icon: (
          <div className="bg-[rgba(220,38,38,1)] p-2 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
        ),
        duration: 3000,
        position: "bottom-right",
        style: { background: "rgba(31,31,33,1)", color: "#fff" }
      });
      return false;
    }

    const formattedDate = `${selectedYear}-${selectedMonth}-${selectedDay}`;
    setStartDate(formattedDate);
    return true;
  };

  // ⬇️ Initialize to 1st of next month on mount
  useEffect(() => {
    if (!startDate) {
      const formatted = `${defaultYear}-${defaultMonth}-01`;
      setStartDate(formatted);
    }
    priceInputRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Build day options
  useEffect(() => {
    if (!month || !year) return;
    const monthLength = new Date(parseInt(year, 10), parseInt(month, 10), 0).getDate();
    const days = Array.from({ length: monthLength }, (_, i) => {
      const num = i + 1;
      const value = num < 10 ? `0${num}` : `${num}`;
      return { value, label: value };
    });
    setDayOption(days);
  }, [month, year]);

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 2 }, (_, i) => {
    const y = (currentYear + i).toString();
    return { value: y, label: y };
  });

  const monthOptions = [
    { value: '01', label: 'January' }, { value: '02', label: 'February' }, { value: '03', label: 'March' },
    { value: '04', label: 'April' }, { value: '05', label: 'May' }, { value: '06', label: 'June' },
    { value: '07', label: 'July' }, { value: '08', label: 'August' }, { value: '09', label: 'September' },
    { value: '10', label: 'October' }, { value: '11', label: 'November' }, { value: '12', label: 'December' }
  ];

  const leaseDurationOptions = Array.from({ length: 13 }, (_, i) =>
    i === 0
      ? { value: 'Month-To-Month / Flexible', label: 'Month-to-Month / Flexible' }
      : i === 1
        ? { value: '1 Months', label: '1 Month' }
        : { value: `${i} Months`, label: `${i} Months` }
  );


  const handleContinue = () => {
    if (!monthlyPrice || monthlyPrice === '0') {
      toast("Please enter a valid monthly price.", {
        icon: (
          <div className="bg-[rgba(220,38,38,1)] p-2 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
        ),
        duration: 3000,
        position: "bottom-center",
        style: { background: "rgba(31,31,33,1)", color: "#fff" }
      });
      return;
    }

    if (isPastDate(month, day, year)) {
      toast("Please select a future date for your rental start date.", {
        icon: (
          <div className="bg-[rgba(220,38,38,1)] p-2 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
        ),
        duration: 3000,
        position: "bottom-center",
        style: { background: "rgba(31,31,33,1)", color: "#fff" }
      });
      return;
    }

    setActiveStep(3);
  };

  return (
    <div className="bg-white rounded-t-[2rem] h-full overflow-y-auto">
      <div className="p-6 max-w-md mx-auto w-full h-full flex flex-col space-y-4 mb-6">
        {/* Monthly price */}
        <div className="flex flex-col space-y-3">
          <label className="text-sm font-base">Monthly price for your rental?</label>
          <div className="relative w-full">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
            <input
              type="text"
              placeholder="2000"
              value={monthlyPrice}
              ref={priceInputRef}
              onChange={(e) => setMonthlyPrice(e.target.value.replace(/\D/g, ''))}
              className="
                w-full
                rounded-lg
                p-3
                pl-7
                text-sm
                text-[#2C3C4E]
                bg-[#F4F4F4] 
                focus:bg-white 
                focus:border-black
                focus:outline-none
                focus:border
              "
            />
          </div>
        </div>

        {/* Start date */}
        <div className="flex flex-col space-y-3">
          <label className="text-sm font-base">Pick a start date for your rental</label>
          <div className="flex space-x-2">
            <CustomDropdown
              options={monthOptions}
              value={month}
              onChange={(newMonthValue) => {
                // ⬇️ --- NEW LOGIC --- ⬇️
                const now = new Date();
                const currentSystemYear = now.getFullYear();
                const currentSystemMonth = now.getMonth() + 1; // 1-12
                
                const newSelectedMonth = parseInt(newMonthValue, 10);
                const currentSelectedYear = parseInt(year, 10); // Year from state

                let newYear = year; // Default to current year state

                // This is your requested logic:
                // If selected month is in the past (e.g., Jan) 
                // AND the current year in state is the current system year (e.g., 2025)
                if (newSelectedMonth < currentSystemMonth && currentSelectedYear === currentSystemYear) {
                  // Then bump the year to next year
                  newYear = (currentSystemYear + 1).toString();
                  setYear(newYear); // Update year state
                }

                // Also check if the current day is valid for the new month/year
                let newDay = day;
                const newMonthLength = new Date(parseInt(newYear, 10), newSelectedMonth, 0).getDate();
                if (parseInt(day, 10) > newMonthLength) {
                  newDay = '01'; // Reset day
                  setDay(newDay); // Update day state
                }

                setMonth(newMonthValue); // Update month state
                handleDateChange(newMonthValue, newDay, newYear);
                // ⬆️ --- END NEW LOGIC --- ⬆️
              }}
              className="flex-1"
            />
            <CustomDropdown
              options={dayOption}
              value={day}
              onChange={(value) => {
                setDay(value);
                handleDateChange(month, value, year);
              }}
              className="flex-1"
            />
            <CustomDropdown
              options={yearOptions}
              value={year}
              onChange={(value) => {
                setYear(value);
                handleDateChange(month, day, value);
              }}
              className="flex-1"
            />
          </div>
        </div>

        {/* Lease duration */}
        <div className="flex flex-col space-y-3">
          <label className="text-sm font-base">How long is the lease duration?</label>
          <CustomDropdown
            options={leaseDurationOptions}
            value={leaseDuration}
            onChange={(value) => setLeaseDuration(value)}
            className="w-full"
          />
        </div>

        <br /><br />

        {/* Continue button */}
        <button
          onClick={handleContinue}
          type="button"
          className="
            bg-black
            text-white
            w-full
            py-4
            rounded-full
            font-semibold
            text-sm
            focus:outline-none
            focus:ring-2
            focus:ring-black
          
          "
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default RentalDetails;
