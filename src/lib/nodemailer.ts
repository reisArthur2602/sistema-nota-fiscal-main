import nodemailer from 'nodemailer';

import { env } from '@/env';

export const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
    },
});

export type SendMailOptions = {
    to: string | string[];
    subject: string;
    html: string;
    text?: string;
};

export const sendMail = async ({ to, subject, html, text }: SendMailOptions) => {
    const info = await transporter.sendMail({
        from: `"${env.SMTP_FROM_NAME}" <${env.SMTP_FROM_EMAIL}>`,
        to,
        subject,
        html,
        text,
    });

    return info;
};
