import * as React from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow } from '@mui/material';
import MainCard from 'ui-component/cards/MainCard';
import SecondaryAction from 'ui-component/cards/CardSecondaryAction';
import { CSVExport } from './TableExports';
import { header } from './TableBasic';
import axios from 'axios';

let rows = [];
let count = 0;
const columns = [{ id: 'message', label: 'Message', minWidth: 170 }];

function createData(breachData) {
    return typeof breachData === 'string' ? breachData : { breachData };
}

export default function StickyHeadTable() {
    const [page, setPage] = React.useState(0);
    const [rowsPerPage, setRowsPerPage] = React.useState(10);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(+event?.target?.value);
        setPage(0);
    };

    const getRecentBreaches = () => {
        axios
            .get(`/api/v1/breach/recentBreaches`)
            .then((response) => {
                console.log('recent breaches dataaa-------', response.data);
                rows = response.data.data.breachData;
                count = response.data.count;
                // setRecentbreaches(response.data.data.data);
            })
            .catch((error) => {
                console.log(error);
            });
    };

    React.useEffect(() => {
        getRecentBreaches();
    }, []);

    return (
        <MainCard content={false} title="Recent Breaches" sx={{ backgroundColor: '#E3F2FD' }}>
            <TableContainer sx={{ maxHeight: 440 }}>
                {count > 0 ? (
                    <Table stickyHeader aria-label="sticky table">
                        <TableBody>
                            {rows.map((row, index) => (
                                <TableRow key={index} sx={{ py: 3 }} hover role="checkbox" tabIndex={-1}>
                                    <TableCell>{row}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <p>No data available.</p>
                )}
            </TableContainer>

            {/* table pagination */}
            <TablePagination
                rowsPerPageOptions={[10, 25, 100]}
                component="div"
                count={rows.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
            />
        </MainCard>
    );
}
