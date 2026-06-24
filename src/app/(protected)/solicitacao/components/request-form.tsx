'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

import { fetchRecord } from '@/http/fetch-record';
import { createRequest } from '../actions';

const requestSchema = z.object({
    registrationId: z.string().min(1, 'Informe o ID do registro.'),
    date: z.string().min(1, 'Data é obrigatória.'),
    name: z.string().min(1, 'Nome é obrigatório.'),
    taxId: z.string().min(1, 'CPF é obrigatório.'),
    address: z.string().min(1, 'Endereço é obrigatório.'),
    specialty: z.string().min(1, 'Especialidade é obrigatória.'),
    amount: z
        .string()
        .min(1, 'Valor é obrigatório.')
        .refine((v) => !isNaN(parseFloat(v.replace(',', '.'))), 'Informe um valor válido.'),
    email: z.string().refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'E-mail inválido.'),
    phone: z.string(),
});

type RequestFormData = z.infer<typeof requestSchema>;

const isMobile = (phone: string) => phone.replace(/\D/g, '').length === 11;

export const RequestForm = () => {
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [emailLocked, setEmailLocked] = useState(false);
    const [phoneLocked, setPhoneLocked] = useState(false);

    const form = useForm<RequestFormData>({
        resolver: zodResolver(requestSchema),
        defaultValues: {
            registrationId: '',
            date: '',
            name: '',
            taxId: '',
            address: '',
            specialty: '',
            amount: '',
            email: '',
            phone: '',
        },
    });

    const handleSearch = async () => {
        const registrationId = form.getValues('registrationId').trim();

        if (!registrationId) {
            form.setError('registrationId', { message: 'Informe o ID do registro.' });
            return;
        }

        setIsSearching(true);
        setSearchError(null);

        const result = await fetchRecord(registrationId);

        setIsSearching(false);

        if (!result.success) {
            setSearchError(result.message);
            return;
        }

        const { data } = result;

        form.setValue('name', data.nome, { shouldValidate: true });
        form.setValue('taxId', data.cpf, { shouldValidate: true });
        form.setValue('address', data.endereco, { shouldValidate: true });
        form.setValue('specialty', data.especialidade, { shouldValidate: true });
        form.setValue('date', new Date(data.data).toISOString().split('T')[0], {
            shouldValidate: true,
        });

        if (data.email) {
            form.setValue('email', data.email);
            setEmailLocked(true);
        } else {
            setEmailLocked(false);
        }

        if (data.telefone && isMobile(data.telefone)) {
            form.setValue('phone', data.telefone);
            setPhoneLocked(true);
        } else {
            form.setValue('phone', '');
            setPhoneLocked(false);
        }

        setDialogOpen(true);
    };

    const handleDialogClose = (open: boolean) => {
        if (!open) {
            const registrationId = form.getValues('registrationId');
            form.reset();
            form.setValue('registrationId', registrationId);
            setSearchError(null);
            setEmailLocked(false);
            setPhoneLocked(false);
        }
        setDialogOpen(open);
    };

    const onSubmit = async (formData: RequestFormData) => {
        const result = await createRequest(formData);

        if (!result.success) {
            toast.error(result.message);
            return;
        }

        toast.success(result.message);
        form.reset();
        setDialogOpen(false);
    };

    return (
        <div>
            <div className="rounded-2xl border bg-card p-5">
                <Field>
                    <FieldLabel htmlFor="registrationId" className="mb-1.5 text-sm">
                        ID do Registro
                    </FieldLabel>
                    <div className="flex gap-2">
                        <Input
                            id="registrationId"
                            placeholder="Ex: 123456"
                            autoComplete="off"
                            className="flex-1"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleSearch();
                                }
                            }}
                            {...form.register('registrationId')}
                        />
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleSearch}
                            disabled={isSearching}
                            className="shrink-0"
                        >
                            {isSearching ? <Spinner /> : <Search className="size-4" />}
                            {isSearching ? 'Buscando...' : 'Buscar'}
                        </Button>
                    </div>
                    <FieldError errors={[form.formState.errors.registrationId]} />
                    {searchError && <FieldError>{searchError}</FieldError>}
                </Field>
            </div>

            <Dialog open={dialogOpen} onOpenChange={handleDialogClose}>
                <DialogContent className="sm:max-w-lg">
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <DialogHeader>
                            <DialogTitle>Dados do Paciente / Cliente</DialogTitle>
                            <DialogDescription>
                                Confira os dados e preencha e-mail e telefone se necessário.
                            </DialogDescription>
                        </DialogHeader>

                        <FieldGroup className="py-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field>
                                    <FieldLabel htmlFor="date">Data</FieldLabel>
                                    <Input
                                        id="date"
                                        type="date"
                                        readOnly
                                        disabled
                                        {...form.register('date')}
                                    />
                                    <FieldError errors={[form.formState.errors.date]} />
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="name">Nome</FieldLabel>
                                    <Input id="name" readOnly disabled {...form.register('name')} />
                                    <FieldError errors={[form.formState.errors.name]} />
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="taxId">CPF</FieldLabel>
                                    <Input id="taxId" readOnly disabled {...form.register('taxId')} />
                                    <FieldError errors={[form.formState.errors.taxId]} />
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="address">Endereço</FieldLabel>
                                    <Input
                                        id="address"
                                        readOnly
                                        disabled
                                        {...form.register('address')}
                                    />
                                    <FieldError errors={[form.formState.errors.address]} />
                                </Field>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field>
                                    <FieldLabel htmlFor="specialty">Especialidade</FieldLabel>
                                    <Input
                                        id="specialty"
                                        readOnly
                                        disabled
                                        {...form.register('specialty')}
                                    />
                                    <FieldError errors={[form.formState.errors.specialty]} />
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="amount">Valor (R$)</FieldLabel>
                                    <Input
                                        id="amount"
                                        placeholder="0,00"
                                        {...form.register('amount')}
                                    />
                                    <FieldError errors={[form.formState.errors.amount]} />
                                </Field>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field>
                                    <FieldLabel htmlFor="email">E-mail</FieldLabel>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="email@exemplo.com"
                                        readOnly={emailLocked}
                                        disabled={emailLocked}
                                        {...form.register('email')}
                                    />
                                    <FieldError errors={[form.formState.errors.email]} />
                                </Field>

                                <Field>
                                    <FieldLabel htmlFor="phone">Telefone</FieldLabel>
                                    <Input
                                        id="phone"
                                        placeholder="(00) 00000-0000"
                                        readOnly={phoneLocked}
                                        disabled={phoneLocked}
                                        {...form.register('phone')}
                                    />
                                    <FieldError errors={[form.formState.errors.phone]} />
                                </Field>
                            </div>
                        </FieldGroup>

                        <DialogFooter>
                            <Button type="submit" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting && <Spinner />}
                                {form.formState.isSubmitting ? 'Enviando...' : 'Enviar Solicitação'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
};
