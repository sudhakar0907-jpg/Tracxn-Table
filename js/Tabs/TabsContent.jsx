import { Children, cloneElement } from 'react';

/**
 * @typedef {Object} TabsContentProps
 * @property {React.ReactNode} [children=null] - Tab content
 * @property {number} activeTab - Active tab index (required)
 */

/**
 * Renders the active tab content. Handles nested tab detection.
 * @type {React.FC<TabsContentProps>}
 */
function TabsContent({ children = null, activeTab }) {
    const content = Children.map(children, child => {
        if (child && child.props && child.props.tabData) {
            return cloneElement(child, {
                isSecondaryTab: true,
                className: 'comp-tab__child--no-border',
            });
        }
        return child;
    });

    return content ? content[activeTab] : null;
}

export default TabsContent;
