'use server';

import { revalidatePath } from 'next/cache';

import prisma from '@/lib/prisma';
import { requirePermission } from '@/utils/require-permission';

type InvoiceInput = {
    registrationId: string;
    date: string;
    name: string;
    taxId: string;
    address: string;
    specialty: string;
    amount: string;
    email?: string;
    phone?: string;
};

export const createRequest = async (
    input: InvoiceInput
): Promise<{ success: boolean; message: string }> => {
    const session = await requirePermission(['RECEPTION', 'SUPER_ADMIN']);

    await prisma.invoice.create({
        data: {
            registrationId: input.registrationId,
            name: input.name,
            taxId: input.taxId,
            address: input.address,
            specialty: input.specialty,
            amount: input.amount,
            date: new Date(input.date),
            email: input.email ?? '',
            phone: input.phone ?? '',
            createdById: session.id,
        },
    });

    revalidatePath('/solicitacao');
    return { success: true, message: 'Solicitação enviada com sucesso.' };
};

export const listRecentRequests = async () => {
    const session = await requirePermission(['RECEPTION', 'SUPER_ADMIN']);

    return prisma.invoice.findMany({
        where: { createdById: session.id },
        select: {
            id: true,
            registrationId: true,
            name: true,
            taxId: true,
            specialty: true,
            date: true,
            status: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
    });
};
