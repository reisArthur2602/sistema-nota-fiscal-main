import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

import { InvoiceStatus } from '@/app/generated/prisma/enums';

import { listRecentRequests } from '../actions';

const statusConfig: Record<InvoiceStatus, { label: string; className: string }> = {
    PENDING: { label: 'Pendente', className: 'border-border bg-transparent text-muted-foreground' },
    ISSUED: {
        label: 'Emitida',
        className: 'border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
    SENT_TO_PATIENT: {
        label: 'Enviada',
        className: 'border-green-500/20 bg-green-500/10 text-green-600 dark:text-green-400',
    },
};

const formatDate = (date: Date) => date.toLocaleDateString('pt-BR', { timeZone: 'UTC' });

export const RecentRequests = async () => {
    const invoices = await listRecentRequests();

    return (
        <div className="overflow-hidden rounded-2xl border bg-card">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Registro</TableHead>
                        <TableHead>Paciente</TableHead>
                        <TableHead>Especialidade</TableHead>
                        <TableHead>Data</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {invoices.length === 0 ? (
                        <TableRow>
                            <TableCell
                                colSpan={5}
                                className="h-24 text-center text-sm text-muted-foreground"
                            >
                                Nenhuma solicitação encontrada.
                            </TableCell>
                        </TableRow>
                    ) : (
                        invoices.map((inv) => (
                            <TableRow key={inv.id}>
                                <TableCell className="font-mono text-xs text-muted-foreground">
                                    {inv.registrationId}
                                </TableCell>
                                <TableCell>
                                    <p className="font-medium">{inv.name}</p>
                                    <p className="text-xs text-muted-foreground">{inv.taxId}</p>
                                </TableCell>
                                <TableCell className="max-w-40 truncate text-muted-foreground">
                                    {inv.specialty}
                                </TableCell>
                                <TableCell className="text-muted-foreground">
                                    {formatDate(inv.date)}
                                </TableCell>
                                <TableCell>
                                    <Badge className={statusConfig[inv.status].className}>
                                        {statusConfig[inv.status].label}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
};
