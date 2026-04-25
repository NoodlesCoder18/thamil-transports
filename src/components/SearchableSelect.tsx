import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Check, Search } from 'lucide-react';

interface Option {
    label: string;
    value: string | number;
}

interface SearchableSelectProps {
    options: Option[];
    value: string | number;
    onChange: (value: string | number) => void;
    placeholder?: string;
    label?: React.ReactNode;
    error?: string;
    className?: string;
    isDisabled?: boolean;
    isLoading?: boolean;
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({
    options,
    value,
    onChange,
    placeholder = 'Select...',
    label,
    error,
    className,
    isDisabled = false,
    isLoading = false,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [openUpward, setOpenUpward] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [selectedLabel, setSelectedLabel] = useState<string>('');

    useEffect(() => {
        const selected = options.find((opt) => opt.value == value);
        setSelectedLabel(selected ? selected.label : '');
    }, [value, options]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleToggle = () => {
        if (isDisabled) return;
        if (!isOpen && wrapperRef.current) {
            const rect = wrapperRef.current.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            setOpenUpward(spaceBelow < 260);
        }
        setIsOpen(!isOpen);
    };

    const filteredOptions = options.filter((option) =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className={`relative ${className}`} ref={wrapperRef}>
            {label && <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>}

            <div
                className={`w-full px-3 h-9 border rounded-lg flex items-center justify-between transition-colors text-sm ${
                    isDisabled ? 'bg-gray-100 cursor-not-allowed opacity-60' : 'bg-white cursor-pointer'
                } ${error ? 'border-red-300' : 'border-gray-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500'}`}
                onClick={handleToggle}
            >
                <span className={`ml-[3px] truncate ${selectedLabel ? 'text-gray-900' : 'text-gray-400'}`}>
                    {isLoading ? 'Loading...' : selectedLabel || placeholder}
                </span>
                {selectedLabel ? (
                    <span
                        className="ml-1 p-0.5 text-gray-400 hover:text-red-500 rounded transition-colors shrink-0"
                        onClick={e => { e.stopPropagation(); onChange(''); setIsOpen(false); }}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </span>
                ) : (
                    <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
                )}
            </div>

            {isOpen && (
                <div className={`absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-hidden flex flex-col ${
                    openUpward ? 'bottom-full mb-1' : 'top-full mt-1'
                }`}>
                    <div className="p-2 border-b border-gray-100 sticky top-0 bg-white">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                            <input
                                type="text"
                                className="w-full pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-md text-xs focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                autoFocus
                            />
                        </div>
                    </div>

                    <div className="overflow-y-auto flex-1">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((option) => (
                                <div
                                    key={option.value}
                                    className={`px-3 py-2 text-sm cursor-pointer flex items-center justify-between hover:bg-gray-50 ${option.value == value ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                                        }`}
                                    onClick={() => {
                                        onChange(option.value);
                                        setIsOpen(false);
                                        setSearchTerm('');
                                    }}
                                >
                                    <span>{option.label}</span>
                                    {option.value == value && <Check className="w-4 h-4" />}
                                </div>
                            ))
                        ) : (
                            <div className="px-3 py-2.5 text-xs text-gray-500 text-center">No results found</div>
                        )}
                    </div>
                </div>
            )}

            {error && <div className="text-red-500 text-xs mt-1">{error}</div>}
        </div>
    );
};

export default SearchableSelect;
