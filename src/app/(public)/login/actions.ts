'use server';

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { JWT_EXPIRY, SESSION_COOKIE } from '@/constants';
import { env } from '@/env';
import prisma from '@/lib/prisma';
import type { SessionPayload } from '@/utils/session';

type LoginInput = {
    username: string;
    password: string;
};

export const loginAction = async (
    input: LoginInput
): Promise<{ success: false; message: string }> => {
    const user = await prisma.user.findUnique({
        where: { username: input.username },
        select: {
            id: true,
            name: true,
            username: true,
            passwordHash: true,
            role: true,
            active: true,
        },
    });

    if (!user || !user.active) {
        return { success: false, message: 'Usuário ou senha inválidos.' };
    }

    const passwordMatch = await bcrypt.compare(input.password, user.passwordHash);

    if (!passwordMatch) {
        return { success: false, message: 'Usuário ou senha inválidos.' };
    }

    const payload: SessionPayload = {
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
    };

    const token = jwt.sign(payload, env.JWT_SECRET, { expiresIn: JWT_EXPIRY });

    (await cookies()).set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 8,
        path: '/',
    });

    const destination =
        user.role === 'ISSUER'
            ? '/emissor'
            : user.role === 'RECEPTION'
              ? '/solicitacao'
              : '/equipe';

    redirect(destination);
};
