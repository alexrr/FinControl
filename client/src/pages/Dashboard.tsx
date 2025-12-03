import { useAccounts, useTransactions, formatCurrency } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Wallet, 
  CreditCard, 
  TrendingUp,
  Calendar,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { AddTransactionDialog } from '@/components/AddTransactionDialog';

export default function Dashboard() {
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

  const totalBalance = accounts
    .filter(a => a.type === 'checking' || a.type === 'savings')
    .reduce((acc, curr) => acc + parseFloat(curr.balance.toString()), 0);

  const totalDebt = accounts
    .filter(a => a.type === 'credit' || a.type === 'loan')
    .reduce((acc, curr) => acc + Math.abs(parseFloat(curr.balance.toString())), 0);

  const netWorth = totalBalance - totalDebt;

  const chartData = [
    { name: 'Янв', income: 4000, expense: 2400 },
    { name: 'Фев', income: 3000, expense: 1398 },
    { name: 'Мар', income: 9800, expense: 2000 },
    { name: 'Апр', income: 3908, expense: 2780 },
    { name: 'Май', income: 4800, expense: 1890 },
    { name: 'Июн', income: 3800, expense: 2390 },
  ];

  const upcomingPayments = accounts
    .filter(a => a.type === 'credit' || a.type === 'loan')
    .map(a => ({
      id: a.id,
      name: a.name,
      amount: a.minPayment ? parseFloat(a.minPayment.toString()) : 0,
      date: a.dueDate,
      color: a.color
    }))
    .sort((a, b) => (a.date || 0) - (b.date || 0));

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-foreground">Обзор</h1>
          <p className="text-muted-foreground">Добро пожаловать обратно, Кирилл</p>
        </div>
        <div className="flex gap-3">
           <Button variant="outline">Скачать отчет</Button>
           <AddTransactionDialog />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-300 group">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-emerald-500/10 rounded-2xl group-hover:bg-emerald-500/20 transition-colors">
                <Wallet className="h-6 w-6 text-emerald-600" />
              </div>
              <Badge variant="outline" className="text-emerald-600 bg-emerald-50 border-emerald-200">
                +2.5%
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Общий баланс</p>
              <h3 className="text-3xl font-bold font-heading tracking-tight text-foreground">
                {formatCurrency(totalBalance)}
              </h3>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-300 group">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-rose-500/10 rounded-2xl group-hover:bg-rose-500/20 transition-colors">
                <CreditCard className="h-6 w-6 text-rose-600" />
              </div>
              <Badge variant="outline" className="text-rose-600 bg-rose-50 border-rose-200">
                -1.2%
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Общая задолженность</p>
              <h3 className="text-3xl font-bold font-heading tracking-tight text-foreground">
                {formatCurrency(totalDebt)}
              </h3>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-300 group bg-gradient-to-br from-primary to-violet-600 text-white border-none">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-white/80">Чистый капитал</p>
              <h3 className="text-3xl font-bold font-heading tracking-tight">
                {formatCurrency(netWorth)}
              </h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>Движение средств</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value/1000}k`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Area type="monotone" dataKey="income" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" />
                    <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <h3 className="text-lg font-bold font-heading text-foreground md:col-span-2">Ваши счета</h3>
             {accounts.map((account) => {
               const balance = parseFloat(account.balance.toString());
               const limit = account.limit ? parseFloat(account.limit.toString()) : null;
               
               return (
                 <div key={account.id} className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card p-5 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                       {account.type === 'credit' || account.type === 'loan' ? <CreditCard size={64} /> : <Wallet size={64} />}
                    </div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-2 h-10 rounded-full" style={{ backgroundColor: account.color }}></div>
                      <div>
                        <p className="font-medium text-foreground">{account.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{account.type === 'checking' ? 'Текущий счет' : account.type === 'credit' ? 'Кредитная карта' : 'Кредит'}</p>
                      </div>
                    </div>
                    <div className="mt-4">
                      <p className="text-2xl font-bold font-heading tracking-tight">
                        {formatCurrency(balance, account.currency)}
                      </p>
                      {limit && (
                        <div className="mt-2">
                          <div className="flex justify-between text-xs text-muted-foreground mb-1">
                             <span>Лимит</span>
                             <span>{Math.round(((limit + balance) / limit) * 100)}% использовано</span>
                          </div>
                          <Progress value={((limit + balance) / limit) * 100} className="h-1.5" />
                        </div>
                      )}
                    </div>
                 </div>
               );
             })}
          </div>
        </div>

        {/* Sidebar / Upcoming Payments */}
        <div className="space-y-6">
          <Card className="border-border/50 shadow-sm h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Ближайшие платежи
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {upcomingPayments.map((payment, idx) => {
                  const daysLeft = payment.date ? payment.date - new Date().getDate() : 0;
                  const isUrgent = daysLeft <= 3 && daysLeft >= 0;
                  
                  return (
                    <div key={idx} className="flex items-start gap-4 pb-4 border-b border-border last:border-0 last:pb-0">
                       <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-secondary flex flex-col items-center justify-center border border-border">
                          <span className="text-xs font-medium text-muted-foreground uppercase">Май</span>
                          <span className="text-lg font-bold text-foreground">{payment.date}</span>
                       </div>
                       <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-1">
                             <p className="font-medium text-foreground truncate pr-2">{payment.name}</p>
                             <span className="font-bold text-foreground whitespace-nowrap">{formatCurrency(payment.amount)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                             {isUrgent ? (
                               <Badge variant="destructive" className="h-5 px-1.5 text-[10px]">Срочно</Badge>
                             ) : (
                               <Badge variant="secondary" className="h-5 px-1.5 text-[10px] bg-secondary text-muted-foreground">через {daysLeft < 0 ? 30 + daysLeft : daysLeft} дн.</Badge>
                             )}
                             <Button size="sm" variant="ghost" className="h-6 text-xs text-primary hover:text-primary/80 px-0">Оплатить</Button>
                          </div>
                       </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 p-4 rounded-xl bg-primary/5 border border-primary/10">
                 <div className="flex items-center gap-2 mb-2 text-primary">
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm font-semibold">Совет</span>
                 </div>
                 <p className="text-xs text-muted-foreground">
                   Если внести на кредитку ВТБ дополнительно 5 000 ₽ в этом месяце, вы сэкономите 12 400 ₽ на процентах за год.
                 </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
