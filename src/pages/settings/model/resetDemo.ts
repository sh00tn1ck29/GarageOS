import {
  demoStorageKeys,
  themeStorageKey,
  workshopStorageKey,
} from '@/shared/config/storage';

export function clearDemoStorage(storage: Storage) {
  for (const key of Object.values(demoStorageKeys)) storage.removeItem(key);
  storage.removeItem(workshopStorageKey);
  storage.removeItem(themeStorageKey);
}
