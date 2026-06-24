import { listInvoices } from '../actions';
import { InvoiceQueueTable } from './invoice-queue-table';

export const InvoiceQueueContent = async () => {
    const invoices = await listInvoices();
    return <InvoiceQueueTable invoices={invoices} />;
};
