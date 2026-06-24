'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { type PropsWithChildren, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';

import { createUser, updateUser } from '../actions';
import type { UserRow } from './team-columns';

const userSchema = z
    .object({
        name: z.string().min(1, 'Nome é obrigatório.'),
        password: z.string().optional(),
        confirmPassword: z.string().optional(),
        role: z.enum(['SUPER_ADMIN', 'RECEPTION', 'ISSUER']),
    })
    .superRefine((data, ctx) => {
        if (data.password && data.password !== data.confirmPassword) {
            ctx.addIssue({
                code: 'custom',
                message: 'As senhas não coincidem.',
                path: ['confirmPassword'],
            });
        }
    });

type UserFormData = z.infer<typeof userSchema>;

type Props = PropsWithChildren<{
    user?: UserRow;
}>;

export const UserDialog = ({ children, user }: Props) => {
    const [open, setOpen] = useState(false);

    const isEditing = !!user;

    const defaultValues = {
        name: user?.name ?? '',
        password: '',
        confirmPassword: '',
        role: (user?.role ?? 'RECEPTION') as UserFormData['role'],
    };

    const form = useForm<UserFormData>({
        resolver: zodResolver(userSchema),
        defaultValues,
    });

    const handleOpenChange = (v: boolean) => {
        if (!v) form.reset(defaultValues);
        setOpen(v);
    };

    const onSubmit = async (data: UserFormData) => {
        if (!isEditing && (!data.password || data.password.length < 6)) {
            form.setError('password', { message: 'A senha deve ter no mínimo 6 caracteres.' });
            return;
        }

        const { confirmPassword: _, password, ...rest } = data;
        const inputData = { ...rest, password };

        const result = isEditing
            ? await updateUser(user.id, inputData)
            : await createUser(inputData);

        if (!result.success) {
            toast.error(result.message);
            return;
        }

        toast.success(result.message);
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>{children}</DialogTrigger>

            <DialogContent className="sm:max-w-lg">
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <DialogHeader>
                        <DialogTitle>{isEditing ? 'Editar usuário' : 'Novo usuário'}</DialogTitle>
                        <DialogDescription>
                            {isEditing
                                ? 'Atualize os dados do usuário.'
                                : 'O nome de usuário (login) é gerado automaticamente a partir do nome.'}
                        </DialogDescription>
                    </DialogHeader>

                    <FieldGroup className="py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <Field className="col-span-2">
                                <FieldLabel htmlFor="name">Nome</FieldLabel>
                                <Input
                                    id="name"
                                    placeholder="Nome completo"
                                    {...form.register('name')}
                                />
                                <FieldError errors={[form.formState.errors.name]} />
                            </Field>

                            <Field className="col-span-2">
                                <FieldLabel htmlFor="role">Perfil</FieldLabel>
                                <Controller
                                    control={form.control}
                                    name="role"
                                    render={({ field }) => (
                                        <Select value={field.value} onValueChange={field.onChange}>
                                            <SelectTrigger id="role" className="w-full">
                                                <SelectValue placeholder="Selecione um perfil" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                                                <SelectItem value="RECEPTION">Recepção</SelectItem>
                                                <SelectItem value="ISSUER">Emissor</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                                <FieldError errors={[form.formState.errors.role]} />
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="password">Senha</FieldLabel>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="••••••••"
                                    {...form.register('password')}
                                />
                                {isEditing && (
                                    <FieldDescription>
                                        Deixe em branco para não alterar.
                                    </FieldDescription>
                                )}
                                <FieldError errors={[form.formState.errors.password]} />
                            </Field>

                            <Field>
                                <FieldLabel htmlFor="confirmPassword">Confirmar senha</FieldLabel>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    placeholder="••••••••"
                                    {...form.register('confirmPassword')}
                                />
                                <FieldError errors={[form.formState.errors.confirmPassword]} />
                            </Field>
                        </div>
                    </FieldGroup>

                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="outline">
                                Cancelar
                            </Button>
                        </DialogClose>
                        <Button type="submit" disabled={form.formState.isSubmitting}>
                            {form.formState.isSubmitting && <Spinner />}
                            {form.formState.isSubmitting ? 'Salvando...' : 'Salvar'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};
