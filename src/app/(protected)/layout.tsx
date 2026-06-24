import { PropsWithChildren } from 'react';

export const dynamic = 'force-dynamic';

import { OnboardingDialog } from '@/components/onboarding-dialog';

import { requireAuth } from '@/utils/require-auth';
import { Header } from './components/header';
import { NotificacaoEmissor } from './components/notificacao-emissor';
import { Sidebar } from './components/sidebar';

const ProtectedLayout = async ({ children }: PropsWithChildren) => {
    const session = await requireAuth();

    return (
        <div className="flex h-dvh overflow-hidden">
            <Sidebar role={session.role} />
            <div className="flex flex-1 flex-col overflow-hidden">
                <Header name={session.name} username={session.username} role={session.role} />
                <main className="flex-1 overflow-y-auto p-6">{children}</main>
            </div>

            {session.role === 'ISSUER' && <NotificacaoEmissor />}
            <OnboardingDialog userId={session.id} role={session.role} name={session.name} />
        </div>
    );
};

export default ProtectedLayout;
