'use server';

import { revalidatePath } from 'next/cache';

import { InvoiceStatus } from '@/app/generated/prisma/enums';
import { sendMail } from '@/lib/nodemailer';
import prisma from '@/lib/prisma';
import { buildMensagem } from '@/utils/build-message';
import { requireAuth } from '@/utils/require-auth';
import { requirePermission } from '@/utils/require-permission';

export const listInvoices = async () => {
    await requirePermission(['ISSUER', 'SUPER_ADMIN']);

    return prisma.invoice.findMany({
        include: {
            createdBy: { select: { name: true, username: true } },
        },
        orderBy: { status: 'asc' },
    });
};

export const countPending = async (): Promise<number> => {
    await requireAuth();

    return prisma.invoice.count({
        where: { status: InvoiceStatus.PENDING },
    });
};

export const sendInvoice = async (
    invoiceId: string,
    invoiceLink: string
): Promise<{ success: boolean; message: string }> => {
    await requirePermission(['ISSUER', 'SUPER_ADMIN']);

    const invoice = await prisma.invoice.findUnique({
        where: { id: invoiceId },
    });

    if (!invoice) return { success: false, message: 'Solicitação não encontrada.' };

    if (invoice.email) {
        const message = buildMensagem(invoice, invoiceLink);

        await sendMail({
            to: invoice.email,
            subject: 'Sua nota fiscal está disponível',
            text: message,
            html: message.replace(/\n/g, '<br>'),
        });
    }

    await prisma.invoice.update({
        where: { id: invoiceId },
        data: { status: InvoiceStatus.SENT_TO_PATIENT },
    });

    revalidatePath('/emissor');
    return { success: true, message: 'Nota fiscal enviada com sucesso!' };
};
