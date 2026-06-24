'use server';

import { env } from '@/env';
import { requireAuth } from '@/utils/require-auth';

type RecordResponse = {
    data: string;
    nome: string;
    cpf: string;
    endereco: string;
    especialidade: string;
    email?: string;
    telefone?: string;
};

export const fetchRecord = async (
    recordId: string
): Promise<{ success: true; data: RecordResponse } | { success: false; message: string }> => {
    await requireAuth();

    try {
        const res = await fetch(`${env.EXTERNAL_API}/${recordId}`, {
            cache: 'no-store',
        });

        if (!res.ok) return { success: false, message: 'Registro não encontrado.' };

        const data: RecordResponse = await res.json();
        return { success: true, data };
    } catch {
        return { success: false, message: 'Erro ao buscar registro. Tente novamente.' };
    }
};
