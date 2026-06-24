'use client';

import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    useReactTable,
    type ColumnFiltersState,
    type FilterFn,
} from '@tanstack/react-table';
import { useState } from 'react';

import { Input } from '@/components/ui/input';
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { PER_PAGE } from '@/constants';

import { invoiceQueueColumns, type InvoiceRow } from './invoice-queue-columns';

const globalFilterFn: FilterFn<InvoiceRow> = (row, _columnId, filterValue: string) => {
    const s = filterValue.toLowerCase();
    return (
        row.original.name.toLowerCase().includes(s) ||
        row.original.taxId.includes(s) ||
        row.original.registrationId.toLowerCase().includes(s) ||
        row.original.specialty.toLowerCase().includes(s)
    );
};

export const InvoiceQueueTable = ({ invoices }: { invoices: InvoiceRow[] }) => {
    const [globalFilter, setGlobalFilter] = useState('');
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

    const table = useReactTable({
        data: invoices,
        columns: invoiceQueueColumns,
        state: { globalFilter, columnFilters },
        onGlobalFilterChange: setGlobalFilter,
        onColumnFiltersChange: setColumnFilters,
        globalFilterFn,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize: PER_PAGE } },
    });

    const statusFilter =
        (columnFilters.find((f) => f.id === 'status')?.value as string) ?? 'all';

    const handleStatusChange = (value: string) =>
        setColumnFilters(value === 'all' ? [] : [{ id: 'status', value }]);

    const { pageIndex } = table.getState().pagination;
    const pageCount = table.getPageCount();

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <Input
                    placeholder="Buscar paciente, CPF, registro..."
                    value={globalFilter}
                    onChange={(e) => {
                        setGlobalFilter(e.target.value);
                        table.setPageIndex(0);
                    }}
                    className="max-w-72"
                />

                <Select value={statusFilter} onValueChange={handleStatusChange}>
                    <SelectTrigger className="w-40">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="PENDING">Pendente</SelectItem>
                        <SelectItem value="ISSUED">Emitida</SelectItem>
                        <SelectItem value="SENT_TO_PATIENT">Enviada</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="overflow-hidden rounded-2xl border bg-card">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id}>
                                        {flexRender(
                                            header.column.columnDef.header,
                                            header.getContext(),
                                        )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={invoiceQueueColumns.length}
                                    className="h-24 text-center text-sm text-muted-foreground"
                                >
                                    Nenhuma solicitação encontrada.
                                </TableCell>
                            </TableRow>
                        ) : (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id}>
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext(),
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {pageCount > 1 && (
                <Pagination className="justify-end">
                    <PaginationContent>
                        <PaginationItem>
                            <PaginationPrevious
                                text="Anterior"
                                onClick={() => table.previousPage()}
                                aria-disabled={!table.getCanPreviousPage()}
                                className={
                                    !table.getCanPreviousPage()
                                        ? 'pointer-events-none opacity-50'
                                        : ''
                                }
                            />
                        </PaginationItem>
                        <PaginationItem>
                            <span className="px-2 text-sm text-muted-foreground">
                                {pageIndex + 1} / {pageCount}
                            </span>
                        </PaginationItem>
                        <PaginationItem>
                            <PaginationNext
                                text="Próxima"
                                onClick={() => table.nextPage()}
                                aria-disabled={!table.getCanNextPage()}
                                className={
                                    !table.getCanNextPage()
                                        ? 'pointer-events-none opacity-50'
                                        : ''
                                }
                            />
                        </PaginationItem>
                    </PaginationContent>
                </Pagination>
            )}
        </div>
    );
};
