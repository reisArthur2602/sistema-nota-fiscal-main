'use client';

import { type PropsWithChildren } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { InvoiceStatus } from '@/app/generated/prisma/enums';
import { formatDate } from '@/utils/format-date';

import type { InvoiceRow } from './invoice-queue-columns';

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

type Props = PropsWithChildren<{
    invoice: InvoiceRow;
}>;

export const InvoiceDetailsDialog = ({ invoice, children }: Props) => {
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>

            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Detalhes da Solicitação</DialogTitle>
                    <DialogDescription>Registro #{invoice.registrationId}</DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-1 text-sm">
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-0.5">
                            <p className="text-xs text-muted-foreground">Data</p>
                            <p>{formatDate(invoice.date)}</p>
                        </div>
                        <div className="space-y-0.5">
                            <p className="text-xs text-muted-foreground">Status</p>
                            <Badge className={statusConfig[invoice.status].className}>
                                {statusConfig[invoice.status].label}
                            </Badge>
                        </div>
                    </div>

                    <Separator />

                    <div className="space-y-3">
                        <div className="space-y-0.5">
                            <p className="text-xs text-muted-foreground">Nome</p>
                            <p className="font-medium">{invoice.name}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-0.5">
                                <p className="text-xs text-muted-foreground">CPF</p>
                                <p>{invoice.taxId}</p>
                            </div>
                            <div className="space-y-0.5">
                                <p className="text-xs text-muted-foreground">Telefone</p>
                                <p>{invoice.phone || '—'}</p>
                            </div>
                        </div>
                        <div className="space-y-0.5">
                            <p className="text-xs text-muted-foreground">E-mail</p>
                            <p>{invoice.email || '—'}</p>
                        </div>
                        <div className="space-y-0.5">
                            <p className="text-xs text-muted-foreground">Endereço</p>
                            <p>{invoice.address}</p>
                        </div>
                    </div>

                    <Separator />

                    <div className="space-y-0.5">
                        <p className="text-xs text-muted-foreground">Especialidade</p>
                        <p className="font-medium">{invoice.specialty}</p>
                    </div>

                    <Separator />

                    <div className="space-y-0.5">
                        <p className="text-xs text-muted-foreground">Solicitado por</p>
                        <p className="font-medium">{invoice.createdBy.name}</p>
                        <p className="text-xs text-muted-foreground">@{invoice.createdBy.username}</p>
                    </div>
                </div>

                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Fechar</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
