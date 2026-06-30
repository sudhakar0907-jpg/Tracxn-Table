import Tooltip from '../../../TooltipV2';

const DropIndicator = ({ color, className, dropIndicatorPosition, height = '100%', isFrozen }) => {
    const indicator = (
        <svg
            width="8"
            height={height}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
            style={{ top: 0, [dropIndicatorPosition]: -4 }}>
            <line
                x1="1"
                y1="-1"
                x2={height}
                y2="-1"
                transform="matrix(0 1 1 0 5 6)"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="5 5"
            />
            <path
                d="M8 4C8 6.20914 6.20914 8 4 8C1.79086 8 0 6.20914 0 4C0 1.79086 1.79086 0 4 0C6.20914 0 8 1.79086 8 4ZM1.92272 4C1.92272 5.14725 2.85275 6.07728 4 6.07728C5.14725 6.07728 6.07728 5.14725 6.07728 4C6.07728 2.85275 5.14725 1.92272 4 1.92272C2.85275 1.92272 1.92272 2.85275 1.92272 4Z"
                fill={color}
            />
        </svg>
    );

    return isFrozen ? (
        <Tooltip
            overlayContent="Adding column is restricted in locked areas. Please choose another position."
            defaultOpen>
            {indicator}
        </Tooltip>
    ) : (
        indicator
    );
};

export default DropIndicator;
