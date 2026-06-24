import { z } from 'zod';

export const envSchema = z.object({
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
    JWT_SECRET: z.string().min(1, 'JWT_SECRET is required'),
    EXTERNAL_API: z.url({ message: 'EXTERNAL_API must be a valid URL' }),

    SMTP_HOST: z.string().min(1, 'SMTP_HOST is required'),
    SMTP_PORT: z.coerce.number().default(587),
    SMTP_SECURE: z.string().optional().default('false').transform((v) => v === 'true'),
    SMTP_USER: z.string().min(1, 'SMTP_USER is required'),
    SMTP_PASS: z.string().min(1, 'SMTP_PASS is required'),
    SMTP_FROM_NAME: z.string().min(1, 'SMTP_FROM_NAME is required'),
    SMTP_FROM_EMAIL: z.email({ message: 'SMTP_FROM_EMAIL must be a valid email' }),

    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    NEXT_PUBLIC_URL: z.string().url().default('http://localhost:3000'),
});

export type EnvSchema = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    const { fieldErrors } = parsed.error.flatten();
    const message = Object.entries(fieldErrors)
        .map(([key, errors]) => `  ${key}: ${errors?.join(', ')}`)
        .join('\n');
    throw new Error(`Invalid environment variables:\n${message}`);
}

export const env: EnvSchema = parsed.data;
