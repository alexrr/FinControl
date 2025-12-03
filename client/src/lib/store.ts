import { create } from 'zustand';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAccounts, fetchTransactions, createAccount as apiCreateAccount, createTransaction as apiCreateTransaction } from './api';
import type { Account, Transaction } from '@shared/schema';

export type TransactionType = 'income' | 'expense' | 'payment' | 'transfer';
export type PaymentMethod = 'cash' | 'card' | 'transfer';

// React Query hooks for data fetching
export function useAccounts() {
  return useQuery({
    queryKey: ['accounts'],
    queryFn: fetchAccounts,
  });
}

export function useTransactions() {
  return useQuery({
    queryKey: ['transactions'],
    queryFn: fetchTransactions,
  });
}

export function useCreateAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: apiCreateAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: apiCreateTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}

export const formatCurrency = (amount: number | string, currency = 'RUB') => {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: currency,
    maximumFractionDigits: 0,
  }).format(numAmount);
};

export type { Account, Transaction };
