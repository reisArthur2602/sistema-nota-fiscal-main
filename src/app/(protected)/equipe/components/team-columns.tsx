'use client';

import { createColumnHelper } from '@tanstack/react-table';
import { MoreHorizontal } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Role, User } from '@/app/generated/prisma/browser';

import { toggleActive } from '../actions';
import { UserDialog } from './user-dialog';

export type UserRow = Pick<User, 'id' | 'name' | 'username' | 'role' | 'active'>;

export const roleConfig: Record<Role, { label: string; className: string }> = {
    SUPER_ADMIN: { label: 'Super Admin', className: '' },
    RECEPTION: { label: 'Recepção', className: 'border-border bg-transparent text-muted-foreground' },
    ISSUER: {
        label: 'Emissor',
        className: 'border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
};

const ToggleActiveItem = ({ user }: { user: UserRow }) => {
    const router = useRouter();

    const handleClick = async () => {
        const result = await toggleActive(user.id, !user.active);
        if (!result.success) { toast.error(result.message); return; }
        toast.success(result.message);
        router.refresh();
    };

    return (
        <DropdownMenuItem variant="destructive" onClick={handleClick}>
            {user.active ? 'Desativar' : 'Ativar'}
        </DropdownMenuItem>
    );
};

const columnHelper = createColumnHelper<UserRow>();

export const teamColumns = [
    columnHelper.accessor('name', {
        header: 'Usuário',
        cell: (info) => (
            <>
                <p className="font-medium">{info.getValue()}</p>
                <p className="text-xs text-muted-foreground">@{info.row.original.username}</p>
            </>
        ),
    }),
    columnHelper.accessor('role', {
        header: 'Perfil',
        cell: (info) => {
            const cfg = roleConfig[info.getValue()];
            return <Badge className={cfg.className}>{cfg.label}</Badge>;
        },
    }),
    columnHelper.accessor('active', {
        header: 'Situação',
        cell: (info) =>
            info.getValue() ? (
                <Badge className="border-green-500/20 bg-green-500/10 text-green-600 dark:text-green-400">
                    Ativo
                </Badge>
            ) : (
                <Badge className="border-border bg-transparent text-muted-foreground">Inativo</Badge>
            ),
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
                        <UserDialog user={row.original}>
                            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                Editar
                            </DropdownMenuItem>
                        </UserDialog>
                        <DropdownMenuSeparator />
                        <ToggleActiveItem user={row.original} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        ),
    }),
];
