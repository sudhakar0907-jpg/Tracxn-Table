import isEqual from 'lodash/isEqual';
import { memo, useCallback } from 'react';
import { isCustomPreset } from '../../Utils/presetUtils';
import { EMPTY_ARRAY, EMPTY_FUNCTION } from '../../../../constant';
import '../../../../stylesheets/GridTableV2/ColumnPresets.scss';
import Manager from '../../../PopperV2/Manager';
import Popup from '../../../PopperV2/Popup';
import Reference from '../../../PopperV2/Reference';
import clsx from '../../../Utils/functions/clsx';

const QUICK_PRESETS_TITLE = 'Quick Presets';

/**
 * @typedef {Object} ColumnPresetOption
 * @property {string} id - Preset identifier. Reserved values: `'default'` (injected by HOC), `'custom'` (when columns customizer is enabled).
 * @property {string} label - Display label in the dropdown.
 * @property {string[]} [columnKeys] - Ordered visible column keys. Omitted for presets without a fixed column set (e.g. Custom).
 */

/**
 * @typedef {Object} ColumnPresetsProps
 * @property {ColumnPresetOption[]} [presets] - Full preset list including reserved Default/Custom entries prepared by the HOC.
 * @property {string} [selectedPresetId] - Active preset id. When unset, the trigger shows `placeholderLabel`.
 * @property {string} [placeholderLabel='Select preset'] - Trigger label when no preset matches the current column set.
 * @property {(presetId: string) => void} [onPresetSelect] - Called with the selected preset id when a different option is chosen.
 */

const ColumnPresets = ({
    presets = EMPTY_ARRAY,
    selectedPresetId,
    placeholderLabel = 'Select preset',
    onPresetSelect = EMPTY_FUNCTION,
}) => {
    const selectedPreset = presets.find(({ id }) => id === selectedPresetId);
    const displayLabel = selectedPreset?.label ?? placeholderLabel;

    const handlePresetClick = useCallback(
        (presetId, close) => {
            if (presetId === selectedPresetId && !isCustomPreset(presetId)) {
                return;
            }
            onPresetSelect(presetId);
            close();
        },
        [onPresetSelect, selectedPresetId],
    );

    const handleOptionKeyDown = useCallback(
        (event, presetId, close) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                handlePresetClick(presetId, close);
            }
        },
        [handlePresetClick],
    );

    return (
        <Manager slim matchReferenceWidth withArrow={false}>
            <Reference>
                {({ opened }) => (
                    <button
                        type="button"
                        className={clsx(
                            'comp--gridtable__column-presets__trigger',
                            'txn--background-color-ghost-white txn--text-color-dark-gray txn--display-flex-row txn--flex-gap-4 txn--flex-align-center txn--flex-justify-space-between',
                            'txn--text-body txn--padding-4 txn--border txn--border-radius-smd txn--border-color-mercury',
                            'txn--white-space-nowrap txn--cursor-pointer',
                            opened && 'comp--gridtable__column-presets__trigger--opened',
                        )}>
                        <span className="txn--display-flex-row txn--flex-gap-4 txn--flex-align-center txn--flex-1 txn--overflow-hidden txn--flex-justify-flex-start">
                            <i aria-hidden="true" className="fa-solid fa-sliders" />
                            <span className="txn--flex-1 txn--text-left txn--text-truncate">
                                Preset : <span title={displayLabel}>{displayLabel}</span>
                            </span>
                        </span>
                        <i style={{ marginBottom: '2px' }} aria-hidden="true" className="fa-solid fa-chevron-down" />
                    </button>
                )}
            </Reference>
            <Popup>
                {({ close }) => (
                    <div
                        role="listbox"
                        aria-label={QUICK_PRESETS_TITLE}
                        style={{ maxHeight: '300px' }}
                        className="txn--overflow-y-auto">
                        <div className="txn--text-color-dark-gray txn--font-medium txn--padding-8">
                            {QUICK_PRESETS_TITLE}
                        </div>
                        {presets.map(preset => {
                            const isActive = preset.id === selectedPresetId;
                            return (
                                <div
                                    title={preset.label}
                                    key={preset.id}
                                    role="option"
                                    aria-selected={isActive}
                                    tabIndex={0}
                                    className={clsx(
                                        'comp--gridtable__column-presets__option txn--display-flex-row txn--flex-align-center txn--flex-justify-space-between',
                                        'txn--text-color-dark-gray txn--padding-left-20 txn--padding-right-12 txn--padding-vertical-8 txn--cursor-pointer',
                                        isActive && 'txn--text-color-curious-blue',
                                    )}
                                    onClick={() => handlePresetClick(preset.id, close)}
                                    onKeyDown={event => handleOptionKeyDown(event, preset.id, close)}>
                                    <span className="txn--flex-1 txn--text-truncate">{preset.label}</span>
                                    {isActive ? (
                                        <i aria-hidden="true" className="fa fa-check txn--margin-left-8" />
                                    ) : null}
                                </div>
                            );
                        })}
                    </div>
                )}
            </Popup>
        </Manager>
    );
};

/** Re-render only when display/state props change; callbacks should be stable (useCallback). */
const arePropsEqual = (prevProps, nextProps) =>
    prevProps.selectedPresetId === nextProps.selectedPresetId &&
    prevProps.placeholderLabel === nextProps.placeholderLabel &&
    isEqual(prevProps.presets, nextProps.presets);

export default memo(ColumnPresets, arePropsEqual);
