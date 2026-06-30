import React, { memo, useCallback } from 'react';
import { EMPTY_ARRAY, EMPTY_FUNCTION } from '../../constant';
import clsx from '../Utils/functions/clsx';

/**
 * @typedef {Object} ListCustomizerPreset
 * @property {string} id
 * @property {string} label
 * @property {string[]} [columnKeys]
 */

/**
 * @typedef {Object} ListCustomizerPresetsProps
 * @property {ListCustomizerPreset[]} [presets]
 * @property {(preset: ListCustomizerPreset) => void} [onPresetClick]
 */

const SEPARATOR = (
    <span className="txn--text-color-french-gray txn--margin-horizontal-4" aria-hidden="true">
        |
    </span>
);

const ListCustomizerPresets = memo(({ className, presets = EMPTY_ARRAY, onPresetClick = EMPTY_FUNCTION }) => {
    const handleKeyDown = useCallback(
        (event, preset) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onPresetClick?.(preset);
            }
        },
        [onPresetClick],
    );

    if (!presets.length) {
        return null;
    }

    return (
        <div
            className={clsx(
                'comp-list-customizer__presets',
                'txn--display-flex-row txn--flex-wrap-wrap txn--flex-align-center txn--text-caption',
                className,
            )}>
            <span className="txn--text-color-dark-gray txn--margin-right-4">Apply Presets:</span>

            {presets.map((preset, index) => (
                <React.Fragment key={preset.id}>
                    {index > 0 && SEPARATOR}
                    <span
                        role="button"
                        tabIndex={0}
                        className="txn--text-caption txn--text-color-curious-blue txn--cursor-pointer"
                        onClick={() => onPresetClick?.(preset)}
                        onKeyDown={event => handleKeyDown(event, preset)}>
                        {preset.label}
                    </span>
                </React.Fragment>
            ))}
        </div>
    );
});

export default ListCustomizerPresets;
