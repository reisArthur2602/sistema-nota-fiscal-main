import { Suspense } from 'react';
import type { Metadata } from 'next';

import { requirePermission } from '@/utils/require-permission';

import { RecentRequests } from './components/recent-requests';
import { RecentRequestsSkeleton } from './components/recent-requests-skeleton';
import { RequestForm } from './components/request-form';

export const metadata: Metadata = {
    title: 'Solicitações',
};

const SolicitacaoPage = async () => {
    await requirePermission(['RECEPTION', 'SUPER_ADMIN']);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">Solicitações</h1>
                <p className="text-sm text-muted-foreground">
                    Crie e acompanhe as solicitações de nota fiscal
                </p>
            </div>

            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[400px_1fr]">
                <div className="space-y-3">
                    <p className="text-sm font-medium">Nova Solicitação</p>
                    <RequestForm />
                </div>

                <div className="space-y-3">
                    <p className="text-sm font-medium">Últimas Solicitações</p>
                    <Suspense fallback={<RecentRequestsSkeleton />}>
                        <RecentRequests />
                    </Suspense>
                </div>
            </div>
        </div>
    );
};

export default SolicitacaoPage;
