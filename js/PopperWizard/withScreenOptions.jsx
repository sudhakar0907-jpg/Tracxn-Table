import { EMPTY_ARRAY } from '../../constant';

const withScreenOptions = ({ screens = EMPTY_ARRAY, index = 0, goToScreen, hidePopper, goToList }) => {
    const {
        contentRenderer: Node,
        titleRenderer: Title,
        showPrevNext = true,
        showHeader = true,
        disablePrev = false,
        disableNext = false,
    } = screens[index];

    const prev = index - 1 >= 0 ? screens[index - 1] : null;
    const next = index + 1 < screens.length ? screens[index + 1] : null;
    const isFirstScreen = index === 0;

    const node =
        typeof Node === 'function' ? (
            <Node goToScreen={goToScreen} hidePopper={hidePopper} goToList={goToList} />
        ) : (
            <div className="txn--padding">{Node}</div>
        );
    const title =
        typeof Title === 'function' ? (
            <Title goToScreen={goToScreen} hidePopper={hidePopper} goToList={goToList} />
        ) : (
            Title
        );

    const isPrevDisabled = typeof disablePrev === 'function' ? disablePrev(screens[index]) : disablePrev;
    const isNextDisabled = typeof disableNext === 'function' ? disableNext(screens[index]) : disableNext;

    return (
        <>
            {showHeader ? (
                <div className="txn--display-flex-row txn--flex-align-center txn--padding txn--border-bottom-alt">
                    {showPrevNext && (prev || isFirstScreen) ? (
                        <i
                            className={`fa fa-angle-left txn--margin-right${
                                isPrevDisabled ? ' txn--text-color-monsoon' : ''
                            }`}
                            onClick={isPrevDisabled ? undefined : () => goToScreen(isFirstScreen ? null : prev.id)}
                            onKeyPress={e => {
                                if (e.which === 13 && !isPrevDisabled) {
                                    goToScreen(isFirstScreen ? null : prev.id);
                                }
                            }}
                            tabIndex={0}
                            role="button"
                            disabled={isPrevDisabled}
                            aria-label="Previous"
                        />
                    ) : null}
                    <span className="txn--flex-1">{title}</span>
                    {showPrevNext && next ? (
                        <i
                            className={`fa fa-angle-right txn--margin-left${
                                isNextDisabled ? ' txn--text-color-monsoon' : ''
                            }`}
                            onClick={isNextDisabled ? undefined : () => goToScreen(next.id)}
                            onKeyPress={e => {
                                if (e.which === 13 && !isNextDisabled) {
                                    goToScreen(next.id);
                                }
                            }}
                            tabIndex={0}
                            role="button"
                            disabled={isNextDisabled}
                            aria-label="Next"
                        />
                    ) : null}
                </div>
            ) : null}
            {node}
        </>
    );
};

export default withScreenOptions;
