const getDerivedPropValue = (value, allowedValues, defaultValue) => {
    return allowedValues.includes(value) ? value : defaultValue;
};

export default getDerivedPropValue;
