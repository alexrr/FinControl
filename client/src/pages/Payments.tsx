import { useAccounts, useTransactions, formatCurrency } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Filter, ArrowUpRight, ArrowDownRight, RefreshCcw } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import { AddTransactionDialog } from '@/components/AddTransactionDialog';

export default function Payments() {
  const { data: transactions = [], isLoading: transactionsLoading } = useTransactions();
  const { data: accounts = [], isLoading: accountsLoading } = useAccounts();

  if (transactionsLoading || accountsLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Загрузка...</p>
        </div>
      </div>
    );
  }

  // Sort by date desc
  const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getAccountName = (id: number) => {
    return accounts.find(a => a.id === id)?.name || 'Неизвестный счет';
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-foreground">Платежи</h1>
          <p className="text-muted-foreground">История и планирование операций</p>
        </div>
        <div className="flex gap-3">
           <Button variant="outline" className="gap-2">
             <Filter className="h-4 w-4" /> Фильтр
           </Button>
           <AddTransactionDialog />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>История операций</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Дата</TableHead>
                <TableHead>Описание</TableHead>
                <TableHead>Счет</TableHead>
                <TableHead>Тип</TableHead>
                <TableHead>Метод</TableHead>
                <TableHead>Сумма</TableHead>
                <TableHead className="text-right">Статус</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedTransactions.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">
                    {format(parseISO(t.date), 'd MMM yyyy', { locale: ru })}
                  </TableCell>
                  <TableCell>{t.description}</TableCell>
                  <TableCell className="text-muted-foreground">{getAccountName(t.accountId)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {t.type === 'income' && <ArrowUpRight className="h-4 w-4 text-emerald-500" />}
                      {t.type === 'expense' && <ArrowDownRight className="h-4 w-4 text-rose-500" />}
                      {t.type === 'transfer' && <RefreshCcw className="h-4 w-4 text-blue-500" />}
                      {t.type === 'payment' && <ArrowDownRight className="h-4 w-4 text-orange-500" />}
                      <span className="capitalize text-sm">
                        {t.type === 'income' ? 'Доход' : 
                         t.type === 'expense' ? 'Расход' : 
                         t.type === 'transfer' ? 'Перевод' : 'Платеж'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                     <Badge variant="outline" className="capitalize font-normal bg-secondary/50">
                        {t.paymentMethod === 'card' ? 'Карта' : 
                         t.paymentMethod === 'cash' ? 'Наличные' : 'Перевод'}
                     </Badge>
                  </TableCell>
                  <TableCell className={`font-bold ${
                    t.type === 'income' ? 'text-emerald-600' : 'text-foreground'
                  }`}>
                    {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                  </TableCell>
                  <TableCell className="text-right">
                    {t.status === 'completed' ? (
                      <Badge variant="default" className="bg-emerald-500 hover:bg-emerald-600">Проведен</Badge>
                    ) : t.status === 'planned' ? (
                      <Badge variant="outline" className="border-dashed border-primary text-primary bg-primary/5">План</Badge>
                    ) : (
                      <Badge variant="secondary">В обработке</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
