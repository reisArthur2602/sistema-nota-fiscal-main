import { ClipboardList, Receipt, Users } from 'lucide-react';

import type { Role } from '@/app/generated/prisma/enums';

export type NavItem = {
    label: string;
    href: string;
    icon: React.ElementType;
    roles: Role[];
};

export type NavGroup = {
    label: string;
    items: NavItem[];
};

export const navGroups: NavGroup[] = [
    {
        label: 'Menu',
        items: [
            {
                label: 'Solicitação',
                href: '/solicitacao',
                icon: ClipboardList,
                roles: ['RECEPTION', 'SUPER_ADMIN'],
            },
            {
                label: 'Emissão',
                href: '/emissor',
                icon: Receipt,
                roles: ['ISSUER', 'SUPER_ADMIN'],
            },
        ],
    },
    {
        label: 'Configurações',
        items: [
            {
                label: 'Equipe',
                href: '/equipe',
                icon: Users,
                roles: ['SUPER_ADMIN'],
            },
        ],
    },
];
