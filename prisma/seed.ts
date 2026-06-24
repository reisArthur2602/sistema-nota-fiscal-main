import bcrypt from 'bcrypt';
import 'dotenv/config';

import { InvoiceStatus, Role } from '@/app/generated/prisma/enums';
import prisma from '@/lib/prisma';

const main = async () => {
    const adminUsername = process.env.SEED_ADMIN_EMAIL ?? 'admin';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'admin123';

    const adminHash = await bcrypt.hash(adminPassword, 12);

    const admin = await prisma.user.upsert({
        where: { username: adminUsername },
        update: {},
        create: {
            name: 'Administrador',
            username: adminUsername,
            passwordHash: adminHash,
            role: Role.SUPER_ADMIN,
            active: true,
        },
    });

    console.log(`Admin user created: ${admin.username} (role: ${admin.role})`);

    const receptionHash = await bcrypt.hash('recep123', 12);

    const reception = await prisma.user.upsert({
        where: { username: 'recepcao' },
        update: {},
        create: {
            name: 'Recepcionista Padrão',
            username: 'recepcao',
            passwordHash: receptionHash,
            role: Role.RECEPTION,
            active: true,
        },
    });

    console.log(`Reception user created: ${reception.username} (role: ${reception.role})`);

    const extraUsers = [
        { name: 'Leandro Monteiro', username: 'leandro.monteiro', password: 'leandro123', role: Role.SUPER_ADMIN },
        { name: 'Claudia Nascimento', username: 'claudia.nascimento', password: 'claudia123', role: Role.ISSUER },
        { name: 'Galeão', username: 'galeao', password: 'galeao123', role: Role.RECEPTION },
        { name: 'Master', username: 'master', password: 'master123', role: Role.RECEPTION },
        { name: 'Lifecare', username: 'lifecare', password: 'lifecare123', role: Role.RECEPTION },
        { name: 'Roma', username: 'roma', password: 'roma123', role: Role.RECEPTION },
    ];

    for (const u of extraUsers) {
        const hash = await bcrypt.hash(u.password, 12);
        await prisma.user.upsert({
            where: { username: u.username },
            update: {},
            create: { name: u.name, username: u.username, passwordHash: hash, role: u.role, active: true },
        });
        console.log(`User created: ${u.username} (role: ${u.role})`);
    }

    const invoiceSeeds = [
        {
            registrationId: 'REG-001',
            name: 'Maria Silva Santos',
            taxId: '123.456.789-00',
            address: 'Rua das Flores, 123 - São Paulo, SP',
            specialty: 'Cardiologia',
            amount: '350.00',
            date: new Date('2025-06-10'),
            email: 'maria.silva@email.com',
            phone: '(11) 91234-5678',
            status: InvoiceStatus.PENDING,
        },
        {
            registrationId: 'REG-002',
            name: 'João Pereira Costa',
            taxId: '987.654.321-00',
            address: 'Av. Brasil, 456 - Rio de Janeiro, RJ',
            specialty: 'Ortopedia',
            amount: '420.00',
            date: new Date('2025-06-11'),
            email: 'joao.pereira@email.com',
            phone: '(21) 98765-4321',
            status: InvoiceStatus.PENDING,
        },
        {
            registrationId: 'REG-003',
            name: 'Ana Paula Ferreira',
            taxId: '456.789.123-00',
            address: 'Rua do Comércio, 789 - Belo Horizonte, MG',
            specialty: 'Dermatologia',
            amount: '280.00',
            date: new Date('2025-06-12'),
            email: 'ana.ferreira@email.com',
            phone: '(31) 97654-3210',
            status: InvoiceStatus.ISSUED,
        },
        {
            registrationId: 'REG-004',
            name: 'Carlos Eduardo Lima',
            taxId: '321.654.987-00',
            address: 'Rua da Paz, 321 - Curitiba, PR',
            specialty: 'Neurologia',
            amount: '500.00',
            date: new Date('2025-06-13'),
            email: 'carlos.lima@email.com',
            phone: '(41) 96543-2109',
            status: InvoiceStatus.SENT_TO_PATIENT,
        },
        {
            registrationId: 'REG-005',
            name: 'Fernanda Oliveira Ramos',
            taxId: '654.321.987-00',
            address: 'Av. Paulista, 1500 - São Paulo, SP',
            specialty: 'Oftalmologia',
            amount: '310.00',
            date: new Date('2025-06-14'),
            email: 'fernanda.ramos@email.com',
            phone: '(11) 95432-1098',
            status: InvoiceStatus.PENDING,
        },
        {
            registrationId: 'REG-006',
            name: 'Roberto Alves Souza',
            taxId: '789.123.456-00',
            address: 'Rua XV de Novembro, 100 - Porto Alegre, RS',
            specialty: 'Endocrinologia',
            amount: '390.00',
            date: new Date('2025-06-15'),
            email: '',
            phone: '(51) 94321-0987',
            status: InvoiceStatus.ISSUED,
        },
        {
            registrationId: 'REG-007',
            name: 'Luciana Martins Barbosa',
            taxId: '147.258.369-00',
            address: 'Rua Dom Pedro II, 55 - Salvador, BA',
            specialty: 'Ginecologia',
            amount: '450.00',
            date: new Date('2025-06-16'),
            email: 'luciana.martins@email.com',
            phone: '(71) 93210-9876',
            status: InvoiceStatus.SENT_TO_PATIENT,
        },
        {
            registrationId: 'REG-008',
            name: 'Paulo Henrique Nunes',
            taxId: '258.369.147-00',
            address: 'Av. Beira Mar, 200 - Fortaleza, CE',
            specialty: 'Urologia',
            amount: '330.00',
            date: new Date('2025-06-17'),
            email: 'paulo.nunes@email.com',
            phone: '(85) 92109-8765',
            status: InvoiceStatus.PENDING,
        },
    ];

    for (const seed of invoiceSeeds) {
        const existing = await prisma.invoice.findFirst({
            where: { registrationId: seed.registrationId },
        });

        if (!existing) {
            await prisma.invoice.create({
                data: {
                    ...seed,
                    createdById: admin.id,
                },
            });
            console.log(`Invoice created: ${seed.registrationId} — ${seed.name}`);
        } else {
            console.log(`Invoice already exists: ${seed.registrationId} — skipped`);
        }
    }
};

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
