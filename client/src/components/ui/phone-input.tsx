import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface Country {
  code: string;
  name: string;
  flag: string;
  dialCode: string;
  pattern: RegExp;
}

const countries: Country[] = [
  { code: "US", name: "United States", flag: "🇺🇸", dialCode: "+1", pattern: /^\+1[2-9]\d{9}$/ },
  { code: "CA", name: "Canada", flag: "🇨🇦", dialCode: "+1", pattern: /^\+1[2-9]\d{9}$/ },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", dialCode: "+44", pattern: /^\+44[1-9]\d{8,9}$/ },
  { code: "AU", name: "Australia", flag: "🇦🇺", dialCode: "+61", pattern: /^\+61[2-478]\d{8}$/ },
  { code: "IN", name: "India", flag: "🇮🇳", dialCode: "+91", pattern: /^\+91[6-9]\d{9}$/ },
  { code: "DE", name: "Germany", flag: "🇩🇪", dialCode: "+49", pattern: /^\+49[1-9]\d{10,11}$/ },
  { code: "FR", name: "France", flag: "🇫🇷", dialCode: "+33", pattern: /^\+33[1-9]\d{8}$/ },
  { code: "JP", name: "Japan", flag: "🇯🇵", dialCode: "+81", pattern: /^\+81[1-9]\d{9,10}$/ },
  { code: "BR", name: "Brazil", flag: "🇧🇷", dialCode: "+55", pattern: /^\+55[1-9]\d{10,11}$/ },
  { code: "MX", name: "Mexico", flag: "🇲🇽", dialCode: "+52", pattern: /^\+52[1-9]\d{9,10}$/ },
];

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}

export function PhoneInput({ value, onChange, placeholder = "Phone number", required = false }: PhoneInputProps) {
  const [selectedCountry, setSelectedCountry] = useState<Country>(countries[0]);
  const [phoneNumber, setPhoneNumber] = useState("");

  const handleCountryChange = (countryCode: string) => {
    const country = countries.find(c => c.code === countryCode);
    if (country) {
      setSelectedCountry(country);
      const newFullNumber = `${country.dialCode}${phoneNumber.replace(/^\+\d+/, "")}`;
      onChange(newFullNumber);
    }
  };

  const handlePhoneChange = (phone: string) => {
    setPhoneNumber(phone);
    const fullNumber = `${selectedCountry.dialCode}${phone}`;
    onChange(fullNumber);
  };

  const isValid = (phone: string) => {
    if (!phone) return false;
    return selectedCountry.pattern.test(phone);
  };

  const displayPhoneNumber = value.replace(selectedCountry.dialCode, "");

  return (
    <div className="space-y-2">
      <Label>Phone Number</Label>
      <div className="flex gap-2">
        <Select value={selectedCountry.code} onValueChange={handleCountryChange}>
          <SelectTrigger className="w-32">
            <SelectValue>
              <div className="flex items-center gap-2">
                <span>{selectedCountry.flag}</span>
                <span className="text-xs">{selectedCountry.dialCode}</span>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {countries.map((country) => (
              <SelectItem key={country.code} value={country.code}>
                <div className="flex items-center gap-2">
                  <span>{country.flag}</span>
                  <span className="text-sm">{country.name}</span>
                  <span className="text-xs text-gray-500">{country.dialCode}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Input
          type="tel"
          placeholder={placeholder}
          value={displayPhoneNumber}
          onChange={(e) => handlePhoneChange(e.target.value)}
          className={`flex-1 ${value && !isValid(value) ? "border-red-500" : ""}`}
          required={required}
        />
      </div>
      
      {value && !isValid(value) && (
        <p className="text-xs text-red-500">
          Please enter a valid phone number for {selectedCountry.name}
        </p>
      )}
    </div>
  );
}