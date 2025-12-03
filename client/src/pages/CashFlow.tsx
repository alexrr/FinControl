import { useAccounts, useTransactions, formatCurrency } from '@/lib/store';
import type { Transaction, Account } from '@shared/schema';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Download, Filter, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { addDays, format, isSameDay, startOfDay, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';

interface DailyBalanceItem {
  date: Date;
  incomes: Transaction[];
  expenses: Transaction[];
  payments: {
    id: string;
    name: string;
    amount: number;
    type: 'credit' | 'loan';
  }[];
  startBalance: number;
  endBalance: number;
}

export default function CashFlow() {
  const { data: accounts = [], isLoading: accountsLoading } = useAccounts();
  const { data: transactions = [], isLoading: transactionsLoading } = useTransactions();

  if (accountsLoading || transactionsLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Загрузка...</p>
        </div>
      </div>
    );
  }

  // Calculate current total balance (liquid assets only)
  const currentLiquidBalance = accounts
    .filter(a => a.type === 'checking' || a.type === 'savings')
    .reduce((acc, curr) => acc + parseFloat(curr.balance.toString()), 0);

  // Generate a 30-day cash flow projection
  const generateCashFlow = () => {
    const flow: DailyBalanceItem[] = [];
    const today = startOfDay(new Date());
    let runningBalance = currentLiquidBalance;

    // Find recurring payments from accounts (loans/credits)
    const debtAccounts = accounts.filter(a => a.type === 'credit' || a.type === 'loan');

    for (let i = 0; i < 30; i++) {
      const currentDate = addDays(today, i);
      
      // 1. Find planned incomes for this day
      const dailyIncomes = transactions.filter(t => 
        (t.type === 'income') && 
        (t.status === 'planned' || t.status === 'pending') &&
        isSameDay(parseISO(t.date), currentDate)
      );

      // 2. Find planned expenses for this day
      const dailyExpenses = transactions.filter(t => 
        (t.type === 'expense' || t.type === 'transfer') && 
        (t.status === 'planned' || t.status === 'pending') &&
        isSameDay(parseISO(t.date), currentDate)
      );

      // 3. Find loan/credit payments due on this day
      const dailyPayments = debtAccounts
        .filter(acc => acc.dueDate === currentDate.getDate())
        .map(acc => ({
          id: `payment-${acc.id}-${i}`,
          name: `Платеж по: ${acc.name}`,
          amount: acc.minPayment ? parseFloat(acc.minPayment.toString()) : 0,
          type: acc.type as 'credit' | 'loan'
        }));

      // Calculate daily totals
      const totalIncome = dailyIncomes.reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0);
      const totalExpense = dailyExpenses.reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0);
      const totalPayments = dailyPayments.reduce((sum, p) => sum + p.amount, 0);

      // Update running balance
      const startBalance = runningBalance;
      runningBalance = runningBalance + totalIncome - totalExpense - totalPayments;

      if (totalIncome > 0 || totalExpense > 0 || totalPayments > 0 || i === 0) {
        flow.push({
          date: currentDate,
          incomes: dailyIncomes,
          expenses: dailyExpenses,
          payments: dailyPayments,
          startBalance,
          endBalance: runningBalance
        });
      }
    }
    
    return flow;
  };

  const cashFlow = generateCashFlow();

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-foreground">Кассовый поток</h1>
          <p className="text-muted-foreground">Прогноз ежедневных остатков с учетом поступлений и обязательств</p>
        </div>
        <div className="flex gap-3">
           <Button variant="outline" className="gap-2">
             <Filter className="h-4 w-4" /> Фильтр
           </Button>
           <Button variant="outline" className="gap-2">
             <Download className="h-4 w-4" /> Экспорт
           </Button>
        </div>
      </div>

      <div className="grid gap-6">
        {cashFlow.map((day, index) => (
          <Card key={index} className={`border-border/50 shadow-sm ${day.endBalance < 0 ? 'border-red-200 bg-red-50/10' : ''}`}>
            <CardHeader className="py-4 bg-secondary/20 border-b border-border/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-background rounded-lg border border-border">
                    <span className="font-bold text-lg">{format(day.date, 'd')}</span>
                    <span className="text-xs text-muted-foreground uppercase ml-1">{format(day.date, 'MMM', { locale: ru })}</span>
                  </div>
                  <div>
                    <CardTitle className="text-base">
                      {isSameDay(day.date, new Date()) ? 'Сегодня' : format(day.date, 'EEEE', { locale: ru })}
                    </CardTitle>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Сальдо на конец дня</p>
                  <p className={`text-xl font-bold font-heading ${day.endBalance < 0 ? 'text-destructive' : 'text-primary'}`}>
                    {formatCurrency(day.endBalance)}
                  </p>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-0">
              <Table>
                <TableBody>
                  {/* Incomes */}
                  {day.incomes.map(income => (
                    <TableRow key={income.id} className="hover:bg-emerald-50/30">
                      <TableCell className="w-[40px] py-3 pl-6">
                        <TrendingUp className="h-4 w-4 text-emerald-500" />
                      </TableCell>
                      <TableCell className="py-3 font-medium">{income.description}</TableCell>
                      <TableCell className="py-3 text-muted-foreground text-sm">Планируемое поступление</TableCell>
                      <TableCell className="py-3 text-right font-bold text-emerald-600">+{formatCurrency(income.amount)}</TableCell>
                    </TableRow>
                  ))}

                  {/* Expenses */}
                  {day.expenses.map(expense => (
                    <TableRow key={expense.id} className="hover:bg-rose-50/30">
                      <TableCell className="w-[40px] py-3 pl-6">
                        <TrendingDown className="h-4 w-4 text-rose-500" />
                      </TableCell>
                      <TableCell className="py-3 font-medium">{expense.description}</TableCell>
                      <TableCell className="py-3 text-muted-foreground text-sm">Планируемый расход</TableCell>
                      <TableCell className="py-3 text-right font-medium text-rose-600">-{formatCurrency(expense.amount)}</TableCell>
                    </TableRow>
                  ))}

                  {/* Loan Payments */}
                  {day.payments.map(payment => (
                    <TableRow key={payment.id} className="hover:bg-blue-50/30 bg-blue-50/10">
                      <TableCell className="w-[40px] py-3 pl-6">
                        <Wallet className="h-4 w-4 text-blue-500" />
                      </TableCell>
                      <TableCell className="py-3 font-medium">{payment.name}</TableCell>
                      <TableCell className="py-3">
                        <Badge variant="outline" className="border-blue-200 text-blue-700 bg-blue-50">Обязательный платеж</Badge>
                      </TableCell>
                      <TableCell className="py-3 text-right font-bold text-foreground">-{formatCurrency(payment.amount)}</TableCell>
                    </TableRow>
                  ))}

                  {/* Empty State for day if nothing happens but balance exists */}
                  {day.incomes.length === 0 && day.expenses.length === 0 && day.payments.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-4 text-sm italic">
                        Нет запланированных операций на этот день
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
