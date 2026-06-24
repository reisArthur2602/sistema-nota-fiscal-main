import type { MetadataRoute } from 'next';

import { env } from '@/env';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: ['/login', '/emissor', '/solicitacao', '/equipe'],
            },
        ],
        sitemap: `${env.NEXT_PUBLIC_URL}/sitemap.xml`,
    };
}
