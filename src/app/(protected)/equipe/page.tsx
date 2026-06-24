import type { Metadata } from 'next';
import { Suspense } from 'react';

import { requirePermission } from '@/utils/require-permission';

import { TeamContent } from './components/team-content';
import { TeamTableSkeleton } from './components/team-table-skeleton';

export const metadata: Metadata = {
    title: 'Equipe',
};

const EquipePage = async () => {
    await requirePermission(['SUPER_ADMIN']);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">Equipe</h1>
                <p className="text-sm text-muted-foreground">
                    Gerencie os usuários e perfis de acesso
                </p>
            </div>

            <Suspense fallback={<TeamTableSkeleton />}>
                <TeamContent />
            </Suspense>
        </div>
    );
};

export default EquipePage;
