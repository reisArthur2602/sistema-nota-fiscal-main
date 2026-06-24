import { Invoice } from '@/app/generated/prisma/client';
import { formatDate } from './format-date';

export const buildMensagem = (invoice: Invoice, link: string) =>
    `Olá, ${invoice.name}.

Sua nota fiscal referente à especialidade "${invoice.specialty}", realizado em ${formatDate(invoice.date)}, já está disponível para acesso.

Acesse sua nota pelo link:
${link}

Atenciosamente,
Equipe NotaFácil`;
