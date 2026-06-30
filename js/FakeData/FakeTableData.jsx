/* eslint-disable */
import { colors } from '@tracxn/pattern-base-variables';

const fakeData = {};

fakeData.tableRows = (function() {
    const a = [];
    for (let i = 0; i < 20; i++) {
        if (i % 5 === 0) {
            a.push({
                sectionHeader: Math.random() > 0.5 ? 'Last Round' : 'First Round',
            });
        } else {
            const coinFlip = Math.random() > 0.5;
            a.push({
                id: i + 1,
                sirName: coinFlip ? 'Ms' : 'Dr',
                firstname: coinFlip ? 'Jane' : 'Avul Pakir Jainilabdeen',
                lastname: coinFlip ? 'Doe' : 'Abdul Kalam Manakkayar',
                email: coinFlip ? 'john.doe@jeemail.com' : 'abdul.kalam@president.com',
                phrase1: `$ ${Math.round(Math.random() * 300 + 1000)}`,
                phrase2: Math.random() > 0.5 ? 'sdfsf' : 'sfsdadsa',
                phrase3: 'ACK',
                phrase4: 'RAM',
                phrase5: 'EEZ',
                phrase6: 'SO',
                phrase7: 'KEWL',
                _config: {
                    legend:
                        Math.random() > 0.5
                            ? { id: 'Group 1', phrase3: 'Group 2', phrase4: 'Group 3' }
                            : { firstname: 'Group 1', phrase2: 'Group 2', phrase3: 'Group 3' },
                },
            });
        }
    }
    return a;
})();

fakeData.tableTotalRows = 20;
fakeData.legendKeys = [
    {
        key: 'Group 1',
        color: colors.pictonBlue,
    },
    {
        key: 'Group 2',
        color: colors.sunsetOrange,
    },
    {
        key: 'Group 3',
        color: colors.pastelOrange,
    },
];
fakeData.tableColumns = [
    {
        key: 'id',
        name: '#',
        width: 800 * 0.08,
    },
    {
        name: 'Name',
        width: 400,
        columns: [
            {
                key: 'sirName',
                name: 'Mr/Ms',
                width: 200,
            },
            {
                key: 'firstname',
                name: 'First Name',
                width: 200,
            },
            {
                key: 'lastname',
                name: 'Last Name',
                width: 200,
            },
        ],
    },
    {
        key: 'email',
        name: 'E-mail Address',
        width: 800 * 0.25,
        formatter: props => <a href={`mailto:${props.value}`}>{props.value}</a>,
    },
    {
        key: 'phrase1',
        name: 'Phrase1',
        width: 800 * 0.15,
    },
    {
        key: 'phrase2',
        name: 'Phrase2',
        width: 800 * 0.15,
        // hasSplitRow: true,
        formatter: props => <div className="txn--text-color-fern">{props.value}</div>,
    },
    {
        key: 'phrase3',
        name: 'Phrase3',
        // hasSplitRow: true,
        width: 800 * 0.15,
    },
    {
        key: 'phrase4',
        name: 'Phrase4',
        width: 800 * 0.15,
    },
    {
        key: 'phrase5',
        name: 'Phrase5',
        width: 800 * 0.15,
    },
    {
        key: 'phrase6',
        name: 'Phrase6',
        width: 800 * 0.15,
    },
    {
        key: 'phrase7',
        name: 'Phrase7',
        width: 800 * 0.15,
    },
];

fakeData.tableMobileLayout = {
    titleKey: 'name',
    titleFormatter: props => <h4>{props.value}</h4>,
    valueKeys: [['phrase2', 'phrase3', 'phrase4']],
};

fakeData.tableDataGetter = function() {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({
                data: (function() {
                    const a = [];
                    for (let i = 0; i < 20; i++) {
                        a.push({
                            id: i + 1,
                            name: 'John Doe',
                            email: 'john.doe@jeemail.com',
                            phrase1: `$${(Math.random() * 1000).toFixed(2)}`,
                            phrase2: 'ACK',
                            phrase3: 'RAM',
                            phrase4: 'EEZ',
                            phrase5: 'SO',
                            phrase6: 'KEWL',
                        });
                    }
                    return a;
                })(),
            });
        }, Math.random() * 4000 + 2000);
    });
};

fakeData.tableNoContentRenderer = function() {
    return (
        <div
            style={{
                padding: 10,
                fontStyle: 'italic',
                textAlign: 'center',
            }}>
            No data available.
        </div>
    );
};

export default fakeData;
