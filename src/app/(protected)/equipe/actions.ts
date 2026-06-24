'use server';

import bcrypt from 'bcrypt';
import { revalidatePath } from 'next/cache';
import slugify from 'slugify';

import { Role } from '@/app/generated/prisma/enums';
import prisma from '@/lib/prisma';
import { requirePermission } from '@/utils/require-permission';

import type { UserRow } from './components/team-columns';

type UserInput = {
    name: string;
    password?: string;
    role: Role;
};

type ActionResult = { success: boolean; message: string };

const generateUsername = (name: string) =>
    slugify(name, { lower: true, replacement: '.', strict: true });

export const listUsers = async (): Promise<UserRow[]> => {
    await requirePermission(['SUPER_ADMIN']);

    return prisma.user.findMany({
        select: { id: true, name: true, username: true, role: true, active: true },
        orderBy: { role: 'desc' },
    });
};

export const createUser = async (
    input: UserInput
): Promise<ActionResult & { id?: string }> => {
    await requirePermission(['SUPER_ADMIN']);

    const username = generateUsername(input.name);

    const exists = await prisma.user.findUnique({ where: { username } });
    if (exists) return { success: false, message: `Nome de usuário "${username}" já está em uso. Tente um nome diferente.` };

    const passwordHash = await bcrypt.hash(input.password!, 12);

    const created = await prisma.user.create({
        data: { name: input.name, username, passwordHash, role: input.role },
        select: { id: true, username: true },
    });

    revalidatePath('/equipe');
    return { success: true, message: `Usuário criado com sucesso. Login: ${created.username}`, id: created.id };
};

export const updateUser = async (id: string, input: UserInput): Promise<ActionResult> => {
    await requirePermission(['SUPER_ADMIN']);

    const data: Record<string, unknown> = {
        name: input.name,
        role: input.role,
    };

    if (input.password && input.password.length >= 6) {
        data.passwordHash = await bcrypt.hash(input.password, 12);
    }

    await prisma.user.update({ where: { id }, data });

    revalidatePath('/equipe');
    return { success: true, message: 'Usuário atualizado com sucesso.' };
};

export const toggleActive = async (id: string, active: boolean): Promise<ActionResult> => {
    const session = await requirePermission(['SUPER_ADMIN']);

    if (id === session.id) {
        return { success: false, message: 'Você não pode desativar sua própria conta.' };
    }

    await prisma.user.update({
        where: { id },
        data: { active },
        select: { username: true },
    });

    revalidatePath('/equipe');
    return { success: true, message: `Usuário ${active ? 'ativado' : 'desativado'} com sucesso.` };
};
