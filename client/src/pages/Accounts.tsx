import { useAccounts, formatCurrency } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Plus, Wallet, CreditCard, MoreHorizontal, History } from 'lucide-react';

export default function Accounts() {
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

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-foreground">Счета и Карты</h1>
          <p className="text-muted-foreground">Управление вашими активами и обязательствами</p>
        </div>
        <Button className="bg-primary text-primary-foreground shadow-lg shadow-primary/25">
          <Plus className="mr-2 h-4 w-4" /> Добавить счет
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((account) => {
          const balance = parseFloat(account.balance.toString());
          const limit = account.limit ? parseFloat(account.limit.toString()) : null;
          const interestRate = account.interestRate ? parseFloat(account.interestRate.toString()) : null;
          
          return (
            <Card key={account.id} className="border-border/50 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div className="p-3 rounded-xl bg-secondary text-foreground">
                     {account.type === 'credit' || account.type === 'loan' ? <CreditCard className="h-6 w-6" /> : <Wallet className="h-6 w-6" />}
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-4">
                  <CardTitle className="text-lg font-medium">{account.name}</CardTitle>
                  <CardDescription className="capitalize mt-1">
                    {account.type === 'checking' ? 'Текущий счет' : 
                     account.type === 'savings' ? 'Накопительный' :
                     account.type === 'credit' ? 'Кредитная карта' : 'Кредит'}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="pb-4 flex-1">
                <div className="mb-4">
                  <p className="text-2xl font-bold font-heading tracking-tight">
                    {formatCurrency(balance, account.currency)}
                  </p>
                  {account.type === 'loan' && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Осталось выплатить: {formatCurrency(Math.abs(balance))}
                    </p>
                  )}
                </div>

                {limit && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Лимит: {formatCurrency(limit)}</span>
                      <span>{Math.round(((limit + balance) / limit) * 100)}%</span>
                    </div>
                    <Progress value={((limit + balance) / limit) * 100} className="h-1.5" />
                  </div>
                )}
                
                {account.type === 'loan' && (
                   <div className="mt-4 flex gap-2">
                     {interestRate && <Badge variant="outline" className="bg-secondary/50">Ставка {interestRate}%</Badge>}
                     {account.dueDate && <Badge variant="outline" className="bg-secondary/50">Платеж {account.dueDate}-го</Badge>}
                   </div>
                )}
              </CardContent>
              <CardFooter className="pt-0 border-t border-border/30 p-4 bg-secondary/20">
                <Button variant="ghost" className="w-full text-xs h-8 justify-start px-2 hover:bg-background/50">
                  <History className="mr-2 h-3 w-3" />
                  История операций
                </Button>
              </CardFooter>
            </Card>
          );
        })}
        
        {/* Add New Card Placeholder */}
        <button className="border-2 border-dashed border-border/60 rounded-2xl p-6 flex flex-col items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 hover:bg-primary/5 transition-all duration-300 min-h-[280px]">
          <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center mb-4 group-hover:bg-background">
            <Plus className="h-6 w-6" />
          </div>
          <p className="font-medium">Открыть новый продукт</p>
          <p className="text-sm opacity-70 mt-1 text-center max-w-[200px]">
            Добавьте банк, карту или создайте цель накопления
          </p>
        </button>
      </div>
    </div>
  );
}
