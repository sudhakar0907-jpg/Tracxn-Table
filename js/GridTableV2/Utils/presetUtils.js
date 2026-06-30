import { removeDuplicates } from '@tracxn/utils';
import { EMPTY_ARRAY } from '../../../constant';

const DEFAULT_PRESET_ID = 'default';
const CUSTOM_PRESET_ID = 'custom';

const getFingerprint = keys => keys.join('|');

export const isDefaultPreset = presetId => presetId === DEFAULT_PRESET_ID;

export const isCustomPreset = presetId => presetId === CUSTOM_PRESET_ID;

export const processPresets = ({
    presets = EMPTY_ARRAY,
    alwaysVisibleKeys = EMPTY_ARRAY,
    defaultOrderKeys = EMPTY_ARRAY,
    showCustomOption = false,
}) => {
    if (!presets.length) return EMPTY_ARRAY;

    const defaultPreset = { id: DEFAULT_PRESET_ID, label: 'Default', columnKeys: defaultOrderKeys };

    const normalizedPresets = [defaultPreset, ...presets].map(preset => {
        const columnKeys = removeDuplicates([...(preset.columnKeys || []), ...alwaysVisibleKeys]);
        return {
            ...preset,
            columnKeys,
            fingerprint: getFingerprint(columnKeys),
        };
    });

    if (showCustomOption) {
        return normalizedPresets.concat({
            id: CUSTOM_PRESET_ID,
            label: 'Custom',
        });
    }

    return normalizedPresets;
};

export const getSelectedPresetId = ({ reorderKeys = EMPTY_ARRAY, presets = EMPTY_ARRAY }) => {
    if (!presets.length) return undefined;
    const matchedPreset = presets.find(preset => {
        if (preset.id === CUSTOM_PRESET_ID) return true;
        if (!preset.fingerprint) return false;

        return preset.fingerprint === getFingerprint(reorderKeys);
    });

    if (matchedPreset) {
        return matchedPreset.id;
    }

    return undefined;
};
