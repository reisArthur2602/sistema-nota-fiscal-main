import type { Prisma } from '@/app/generated/prisma/client';
import { InvoiceStatus } from '@/app/generated/prisma/enums';
import { createColumnHelper } from '@tanstack/react-table';
import { MoreHorizontal } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { formatDate } from '@/utils/format-date';

import { InvoiceDetailsDialog } from './invoice-details-dialog';
import { SendInvoiceDialog } from './send-invoice-dialog';

export type InvoiceRow = Prisma.InvoiceGetPayload<{
    include: { createdBy: { select: { name: true; username: true } } };
}>;

export const statusConfig: Record<InvoiceStatus, { label: string; className: string }> = {
    PENDING: {
        label: 'Pendente',
        className: 'border-border bg-transparent text-muted-foreground',
    },
    ISSUED: {
        label: 'Emitida',
        className: 'border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
    SENT_TO_PATIENT: {
        label: 'Enviada',
        className: 'border-green-500/20 bg-green-500/10 text-green-600 dark:text-green-400',
    },
};

const columnHelper = createColumnHelper<InvoiceRow>();

export const invoiceQueueColumns = [
    columnHelper.accessor('registrationId', {
        header: 'Registro',
        cell: (info) => (
            <span className="font-mono text-xs text-muted-foreground">{info.getValue()}</span>
        ),
    }),
    columnHelper.accessor('name', {
        header: 'Paciente',
        cell: (info) => (
            <>
                <p className="font-medium">{info.getValue()}</p>
                <p className="text-xs text-muted-foreground">{info.row.original.taxId}</p>
            </>
        ),
    }),
    columnHelper.accessor('specialty', {
        header: 'Especialidade',
        cell: (info) => (
            <span className="block max-w-48 truncate text-muted-foreground">{info.getValue()}</span>
        ),
    }),
    columnHelper.accessor('date', {
        header: 'Data',
        cell: (info) => (
            <span className="text-muted-foreground">{formatDate(info.getValue())}</span>
        ),
    }),
    columnHelper.accessor('status', {
        header: 'Status',
        filterFn: (row, _columnId, filterValue: string) => row.original.status === filterValue,
        cell: (info) => {
            const cfg = statusConfig[info.getValue()];
            return <Badge className={cfg.className}>{cfg.label}</Badge>;
        },
    }),
    columnHelper.display({
        id: 'actions',
        cell: ({ row }) => (
            <div className="text-right">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm">
                            <MoreHorizontal className="size-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <InvoiceDetailsDialog invoice={row.original}>
                            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                Ver detalhes
                            </DropdownMenuItem>
                        </InvoiceDetailsDialog>
                        <SendInvoiceDialog invoice={row.original}>
                            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                Enviar nota
                            </DropdownMenuItem>
                        </SendInvoiceDialog>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        ),
    }),
];
