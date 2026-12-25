import { create } from 'zustand';

import { workshopStorageKey } from '@/shared/config/storage';
import { validEmail, validPhone } from '@/shared/lib/contact';

export type Workshop = {
  name: string;
  address: string;
  phone: string;
  email: string;
};

type WorkshopState = {
  workshop: Workshop;
  saveWorkshop: (workshop: Workshop) => boolean;
};

const defaultWorkshop: Workshop = {
  name: 'Apex Auto Works',
  address: 'ul. Rzemieślnicza 24, 02-495 Warsaw',
  phone: '+48 000 240 100',
  email: 'workshop@example.com',
};

export function validateWorkshopField(
  field: keyof Workshop,
  value: string,
): string | true {
  if (!value.trim()) return 'This field is required.';
  if (field === 'phone' && !validPhone(value))
    return 'Enter a valid phone number.';
  if (field === 'email' && !validEmail(value))
    return 'Enter a valid email address.';
  return true;
}

function parseWorkshop(data: unknown): Workshop | null {
  if (!data || typeof data !== 'object') return null;
  const record = data as Partial<Workshop>;
  const workshop = { ...defaultWorkshop };
  for (const field of Object.keys(defaultWorkshop) as (keyof Workshop)[]) {
    const value = record[field];
    if (
      typeof value !== 'string' ||
      validateWorkshopField(field, value) !== true
    )
      return null;
    workshop[field] = value.trim();
  }
  return workshop;
}

function readWorkshop(): Workshop {
  try {
    const saved = localStorage.getItem(workshopStorageKey);
    if (saved) return parseWorkshop(JSON.parse(saved)) ?? defaultWorkshop;
  } catch {
    return defaultWorkshop;
  }
  return defaultWorkshop;
}

export const useWorkshopStore = create<WorkshopState>((set) => ({
  workshop: readWorkshop(),
  saveWorkshop: (values) => {
    const workshop = parseWorkshop(values);
    if (!workshop) return false;
    try {
      localStorage.setItem(workshopStorageKey, JSON.stringify(workshop));
    } catch {
      return false;
    }
    set({ workshop });
    return true;
  },
}));
