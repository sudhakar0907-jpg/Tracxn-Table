import LinesEllipsis from 'react-lines-ellipsis';
import responsiveHOC from 'react-lines-ellipsis/lib/responsiveHOC';

const ResponsiveEllipsis = responsiveHOC()(LinesEllipsis);
/**
 * Multi line truncate library
 */

const MultiLineTruncateJs = props => {
    return <ResponsiveEllipsis {...props} />;
};

export default MultiLineTruncateJs;
