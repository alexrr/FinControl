import { useState } from 'react';
import { useAccounts, useCreateTransaction } from '@/lib/store';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { PlusCircle, Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { ru } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';

type TransactionType = 'income' | 'expense' | 'payment' | 'transfer';
type PaymentMethod = 'cash' | 'card' | 'transfer';

export function AddTransactionDialog() {
  const [open, setOpen] = useState(false);
  const { data: accounts = [] } = useAccounts();
  const createTransaction = useCreateTransaction();
  const { toast } = useToast();
  
  // Form state
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [accountId, setAccountId] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [status, setStatus] = useState<'completed' | 'planned'>('completed');
  const [date, setDate] = useState<Date>(new Date());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await createTransaction.mutateAsync({
        amount: amount,
        description,
        accountId: parseInt(accountId),
        categoryId: 'general',
        type,
        paymentMethod,
        status: status === 'planned' ? 'planned' : 'completed',
        date: format(date, 'yyyy-MM-dd'),
        isRecurring: 0,
      });

      toast({
        title: 'Успешно!',
        description: 'Операция добавлена',
      });

      setOpen(false);
      resetForm();
    } catch (error) {
      toast({
        title: 'Ошибка',
        description: 'Не удалось добавить операцию',
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setAmount('');
    setDescription('');
    setAccountId('');
    setType('expense');
    setPaymentMethod('card');
    setStatus('completed');
    setDate(new Date());
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary/90 gap-2">
          <PlusCircle className="h-4 w-4" />
          Добавить операцию
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Новая операция</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          {/* Transaction Type */}
          <div className="grid grid-cols-3 gap-2">
            <Button 
              type="button" 
              variant={type === 'expense' ? 'default' : 'outline'}
              onClick={() => setType('expense')}
              className="w-full"
            >
              Расход
            </Button>
            <Button 
              type="button" 
              variant={type === 'income' ? 'default' : 'outline'}
              onClick={() => setType('income')}
              className="w-full"
            >
              Доход
            </Button>
            <Button 
              type="button" 
              variant={type === 'transfer' ? 'default' : 'outline'}
              onClick={() => setType('transfer')}
              className="w-full"
            >
              Перевод
            </Button>
          </div>

          {/* Amount & Description */}
          <div className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="amount">Сумма</Label>
              <div className="relative">
                <Input 
                  id="amount" 
                  type="number" 
                  placeholder="0.00" 
                  className="pl-9 text-lg font-bold" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">₽</span>
              </div>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="description">Описание</Label>
              <Input 
                id="description" 
                placeholder="Например: Продукты в Пятерочке" 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Account & Date */}
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Счет списания</Label>
              <Select value={accountId} onValueChange={setAccountId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Выберите счет" />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map(acc => (
                    <SelectItem key={acc.id} value={acc.id.toString()}>
                      {acc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label>Дата</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP", { locale: ru }) : <span>Выберите дату</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(d) => d && setDate(d)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-3">
             <Label>Способ оплаты</Label>
             <RadioGroup value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as PaymentMethod)} className="flex gap-4">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="card" id="card" />
                  <Label htmlFor="card">Карта</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="cash" id="cash" />
                  <Label htmlFor="cash">Наличные</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="transfer" id="transfer" />
                  <Label htmlFor="transfer">Перевод</Label>
                </div>
             </RadioGroup>
          </div>

          {/* Status Toggle */}
          <div className="flex items-center space-x-2 pt-2 border-t border-border/50">
            <Checkbox 
              id="planned" 
              checked={status === 'planned'} 
              onCheckedChange={(checked) => setStatus(checked ? 'planned' : 'completed')}
            />
            <Label htmlFor="planned" className="font-medium cursor-pointer">Это планируемый расход (будущий)</Label>
          </div>

          <div className="pt-4 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Отмена</Button>
            <Button type="submit" disabled={createTransaction.isPending}>
              {createTransaction.isPending ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
