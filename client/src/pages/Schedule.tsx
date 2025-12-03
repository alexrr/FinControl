import { useAccounts, formatCurrency } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CalendarClock, Download, Filter } from 'lucide-react';
import { addMonths, format, setDate } from 'date-fns';
import { ru } from 'date-fns/locale';

interface ScheduleItem {
  id: string;
  accountName: string;
  accountId: number;
  date: Date;
  amount: number;
  type: 'checking' | 'savings' | 'credit' | 'loan';
  status: 'scheduled';
}

export default function Schedule() {
  const { data: accounts = [], isLoading } = useAccounts();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Загрузка...</p>
        </div>
      </div>
    );
  }

  const debtAccounts = accounts.filter(a => a.type === 'credit' || a.type === 'loan');

  // Generate a 12-month projection
  const generateSchedule = () => {
    const schedule: ScheduleItem[] = [];
    const today = new Date();

    for (let i = 0; i < 12; i++) {
      const monthDate = addMonths(today, i);
      
      debtAccounts.forEach(account => {
        if (!account.dueDate) return;

        const paymentDate = setDate(monthDate, account.dueDate);
        
        // If payment date for this month is already passed, skip for the first month
        if (i === 0 && paymentDate < today) return;

        schedule.push({
          id: `${account.id}-${i}`,
          accountName: account.name,
          accountId: account.id,
          date: paymentDate,
          amount: account.minPayment ? parseFloat(account.minPayment.toString()) : 0,
          type: account.type,
          status: 'scheduled'
        });
      });
    }
    
    return schedule.sort((a, b) => a.date.getTime() - b.date.getTime());
  };

  const schedule = generateSchedule();

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-foreground">График платежей</h1>
          <p className="text-muted-foreground">Прогноз обязательных платежей на ближайший год</p>
        </div>
        <div className="flex gap-3">
           <Button variant="outline" className="gap-2">
             <Filter className="h-4 w-4" /> Фильтр
           </Button>
           <Button variant="outline" className="gap-2">
             <Download className="h-4 w-4" /> Экспорт PDF
           </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-primary" />
            График погашения
          </CardTitle>
          <CardDescription>
            Общая сумма к выплате за 12 месяцев: <span className="font-bold text-foreground">{formatCurrency(schedule.reduce((acc, item) => acc + item.amount, 0))}</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Дата</TableHead>
                <TableHead>Счет / Кредит</TableHead>
                <TableHead>Тип</TableHead>
                <TableHead>Сумма</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead className="text-right">Действия</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schedule.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="font-medium">
                    {format(payment.date, 'd MMMM yyyy', { locale: ru })}
                  </TableCell>
                  <TableCell>{payment.accountName}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="capitalize">
                      {payment.type === 'credit' ? 'Кредитная карта' : 'Кредит'}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-bold">
                    {formatCurrency(payment.amount)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                      Ожидается
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">Оплатить</Button>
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
