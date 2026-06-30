export default ({ highlight, isCheckType, errorMessage, value }) => {
    if (errorMessage) return 'error';
    if (highlight && (isCheckType || !value)) return 'highlight';

    return undefined;
};
