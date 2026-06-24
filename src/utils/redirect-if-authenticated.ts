import { redirect } from 'next/navigation';

import { getSession } from '@/utils/session';

export const redirectIfAuthenticated = async () => {
    const session = await getSession();
    if (!session) return;

    const destination =
        session.role === 'ISSUER'
            ? '/emissor'
            : session.role === 'RECEPTION'
              ? '/solicitacao'
              : '/equipe';

    redirect(destination);
};
