import { ISettings } from './settings.interface';
import { Settings } from './settings.model';

// Settings na thakle default value diye create kore dey
const getSettings = async () => {
  return Settings.findOneAndUpdate(
    {},
    { $setOnInsert: {} },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
};

const updateSettings = async (payload: Partial<ISettings>) => {
  return Settings.findOneAndUpdate({}, payload, {
    new: true,
    upsert: true,
    setDefaultsOnInsert: true,
    runValidators: true,
  });
};

export const SettingsService = {
  getSettings,
  updateSettings,
};
