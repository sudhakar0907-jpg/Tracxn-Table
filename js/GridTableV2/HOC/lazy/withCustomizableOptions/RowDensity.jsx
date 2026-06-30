import { useCallback } from 'react';
import Manager from '../../../../PopperV2/Manager';
import Popup from '../../../../PopperV2/Popup';
import Reference from '../../../../PopperV2/Reference';
import clsx from '../../../../Utils/functions/clsx';
import { EMPTY_FUNCTION } from '../../../../../constant';

const CustomIcon = () => {
    return (
        <div className="txn--display-flex-column txn--flex-align-center txn--padding-right-4 txn--margin-right-4 comp--gridtable__row-density__relaxed">
            {Array(2)
                .fill()
                .map(() => (
                    <i className="fa fa-minus comp--gridtable__row-density__icon-minus" />
                ))}
        </div>
    );
};

export const optionsConfig = [
    {
        icon: <CustomIcon />,
        text: 'Relaxed',
    },
    {
        icon: <i className="fa fa-bars txn--padding-right-4 txn--margin-right-4" />,
        text: 'Comfortable',
    },
    {
        icon: <i className="fa fa-align-justify txn--padding-right-2 txn--margin-right-4" />,
        text: 'Compact',
    },
];

const RowDensity = ({ selectedValue = 'comfortable', onOptionSelect = EMPTY_FUNCTION }) => {
    const handleOptionSelect = useCallback(
        (value, close) => {
            onOptionSelect(value.toLowerCase());
            close();
        },
        [onOptionSelect],
    );

    return (
        <Manager slim width="140px" placement="bottom-end">
            <Reference>
                <small
                    role="button"
                    tabIndex={0}
                    className="comp--gridtable__row-density__button txn--text-caption txn--text-color-dark-gray txn--white-space-nowrap">
                    <i className="fa fa-bars txn--padding-right-4" />
                    Row Density
                </small>
            </Reference>
            <Popup>
                {({ close }) =>
                    optionsConfig.map(({ icon, text }) => (
                        <div
                            key={text}
                            role="button"
                            tabIndex={0}
                            onKeyPress={e => {
                                if (e.which === 13) handleOptionSelect(text, close);
                            }}
                            onClick={() => handleOptionSelect(text, close)}
                            className={clsx(
                                'comp--gridtable__row-density-option txn--display-flex-row txn--flex-align-center txn--text-color-dark-gray txn--padding-horizontal-12 txn--padding-vertical-8',
                                selectedValue.toLocaleLowerCase() === text.toLocaleLowerCase() &&
                                    'txn--text-color-curious-blue',
                            )}>
                            <div className="txn--display-flex-row txn--flex-align-center txn--flex-1">
                                {icon}
                                {text}
                            </div>
                            {selectedValue.toLocaleLowerCase() === text.toLocaleLowerCase() && (
                                <i className="fa fa-check comp--gridtable__row-density__icon-check" />
                            )}
                        </div>
                    ))
                }
            </Popup>
        </Manager>
    );
};

export default RowDensity;
