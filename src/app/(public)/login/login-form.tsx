'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

import { toast } from 'sonner';
import { loginAction } from './actions';

const loginSchema = z.object({
    username: z.string().min(3, 'Informe seu nome de usuário.'),
    password: z.string().min(6, 'A senha deve ter no mínimo 6 caracteres.'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginForm = () => {
    const [showPassword, setShowPassword] = useState(false);

    const form = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: { username: '', password: '' },
    });

    const mutation = useMutation({
        mutationFn: async (data: LoginFormData) => await loginAction(data),
        onSuccess({ success, message }) {
            if (!success) return toast.error(message);

            toast.success(message);
        },
        onError() {
            toast.error('Ocorreu um erro ao fazer login.');
        },
    });

    const onSubmit = (data: LoginFormData) => {
        mutation.mutate(data);
    };

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <Field>
                <FieldLabel htmlFor="username">Nome de usuário</FieldLabel>
                <Input
                    id="username"
                    type="text"
                    placeholder="nome.sobrenome"
                    autoComplete="username"
                    {...form.register('username')}
                />
                <FieldError errors={[form.formState.errors.username]} />
            </Field>

            <Field>
                <FieldLabel htmlFor="password">Senha</FieldLabel>
                <div className="relative">
                    <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        autoComplete="current-password"
                        className="pr-10"
                        {...form.register('password')}
                    />
                    <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                    >
                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                </div>
                <FieldError errors={[form.formState.errors.password]} />
            </Field>

            <Button type="submit" className="mt-1 w-full" disabled={mutation.isPending}>
                {mutation.isPending ? (
                    <>
                        <Spinner />
                        Entrando...
                    </>
                ) : (
                    'Entrar'
                )}
            </Button>
        </form>
    );
};
