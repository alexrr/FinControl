import { create } from 'zustand';

export type TransactionType = 'income' | 'expense' | 'payment' | 'transfer';
export type PaymentMethod = 'cash' | 'card' | 'transfer';

export interface Account {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit' | 'loan';
  balance: number;
  currency: string;
  limit?: number; // For credit cards
  interestRate?: number; // For loans/credit
  dueDate?: number; // Day of month for payments
  minPayment?: number;
  color: string;
}

export interface Transaction {
  id: string;
  date: string; // ISO string YYYY-MM-DD
  amount: number;
  description: string;
  categoryId: string;
  accountId: string;
  type: TransactionType;
  paymentMethod: PaymentMethod;
  status: 'completed' | 'pending' | 'planned';
  isRecurring?: boolean;
}

interface FinanceStore {
  accounts: Account[];
  transactions: Transaction[];
  addAccount: (account: Account) => void;
  addTransaction: (transaction: Transaction) => void;
}

export const useFinanceStore = create<FinanceStore>((set) => ({
  accounts: [
    {
      id: '1',
      name: 'Основной Сбер',
      type: 'checking',
      balance: 145000,
      currency: 'RUB',
      color: '#10B981', // Emerald
    },
    {
      id: '2',
      name: 'Тинькофф Black',
      type: 'checking',
      balance: 32400,
      currency: 'RUB',
      color: '#F59E0B', // Amber
    },
    {
      id: '3',
      name: 'Альфа Кредитка',
      type: 'credit',
      balance: -45000,
      limit: 150000,
      currency: 'RUB',
      dueDate: 25,
      minPayment: 2500,
      interestRate: 19.9,
      color: '#EF4444', // Red
    },
    {
      id: '4',
      name: 'Ипотека ВТБ',
      type: 'loan',
      balance: -4500000,
      currency: 'RUB',
      dueDate: 10,
      minPayment: 32500,
      interestRate: 11.5,
      color: '#6366F1', // Indigo
    }
  ],
  transactions: [
    {
      id: 't1',
      date: '2024-05-01',
      amount: 120000,
      description: 'Зарплата',
      categoryId: 'salary',
      accountId: '1',
      type: 'income',
      paymentMethod: 'transfer',
      status: 'completed'
    },
    {
      id: 't2',
      date: '2024-05-03',
      amount: 5000,
      description: 'Продукты',
      categoryId: 'food',
      accountId: '2',
      type: 'expense',
      paymentMethod: 'card',
      status: 'completed'
    },
    {
      id: 't3',
      date: '2024-05-10',
      amount: 32500,
      description: 'Платеж по ипотеке',
      categoryId: 'loan',
      accountId: '4',
      type: 'payment',
      paymentMethod: 'transfer',
      status: 'pending'
    }
  ],
  addAccount: (account) => set((state) => ({ accounts: [...state.accounts, account] })),
  addTransaction: (transaction) => set((state) => ({ transactions: [...state.transactions, transaction] })),
}));

export const formatCurrency = (amount: number, currency = 'RUB') => {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: currency,
    maximumFractionDigits: 0,
  }).format(amount);
};
