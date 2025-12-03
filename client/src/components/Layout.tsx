import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { 
  LayoutDashboard, 
  CreditCard, 
  Wallet, 
  CalendarClock, 
  PieChart, 
  Settings,
  Menu,
  X,
  LogOut,
  ArrowRightLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navigation = [
    { name: 'Главная', href: '/', icon: LayoutDashboard },
    { name: 'Счета и Карты', href: '/accounts', icon: Wallet },
    { name: 'Платежи', href: '/payments', icon: CreditCard },
    { name: 'График платежей', href: '/schedule', icon: CalendarClock },
    { name: 'Кассовый поток', href: '/cashflow', icon: ArrowRightLeft },
    { name: 'Аналитика', href: '/analytics', icon: PieChart },
  ];

  const NavContent = () => (
    <div className="flex flex-col h-full py-6">
      <div className="px-6 mb-8 flex items-center gap-2">
        <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
          <span className="text-primary-foreground font-bold font-heading text-lg">F</span>
        </div>
        <span className="text-xl font-bold font-heading tracking-tight text-foreground">FinTrack</span>
      </div>

      <div className="flex-1 px-4 space-y-1">
        {navigation.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer",
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="px-4 mt-auto pt-6 border-t border-border">
        <div className="flex items-center gap-3 px-3 py-2.5 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
          <Settings className="h-5 w-5" />
          <span className="text-sm font-medium">Настройки</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-64 border-r border-sidebar-border bg-sidebar text-sidebar-foreground fixed h-full z-30">
        <div className="flex flex-col h-full py-6">
          <div className="px-6 mb-8 flex items-center gap-3">
            <div className="h-9 w-9 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
              <span className="text-white font-bold font-heading text-xl">F</span>
            </div>
            <span className="text-xl font-bold font-heading tracking-tight text-sidebar-foreground">FinTrack</span>
          </div>

          <div className="flex-1 px-3 space-y-1">
            <div className="px-3 py-2 text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-wider">Меню</div>
            {navigation.map((item) => {
              const isActive = location === item.href;
              return (
                <Link key={item.name} href={item.href}>
                  <div
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer group",
                      isActive 
                        ? "bg-primary text-white shadow-md shadow-primary/20" 
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    )}
                  >
                    <item.icon className={cn("h-5 w-5 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground")} />
                    {item.name}
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="px-4 mt-auto pt-6 border-t border-sidebar-border/50">
             <div className="flex items-center gap-3 p-3 rounded-xl bg-sidebar-accent/50 border border-sidebar-border">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
                  KV
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-sidebar-foreground truncate">Kirill V.</p>
                  <p className="text-xs text-sidebar-foreground/50 truncate">Pro Plan</p>
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-background border-b border-border flex items-center px-4 z-40 justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-primary-foreground font-bold font-heading text-lg">F</span>
          </div>
          <span className="text-lg font-bold font-heading">FinTrack</span>
        </div>
        <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72 bg-sidebar text-sidebar-foreground border-r-sidebar-border">
            <div className="flex flex-col h-full py-6">
              <div className="px-6 mb-8 flex items-center gap-3">
                <div className="h-9 w-9 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
                  <span className="text-white font-bold font-heading text-xl">F</span>
                </div>
                <span className="text-xl font-bold font-heading tracking-tight text-sidebar-foreground">FinTrack</span>
              </div>
              <div className="flex-1 px-3 space-y-1">
                {navigation.map((item) => {
                  const isActive = location === item.href;
                  return (
                    <Link key={item.name} href={item.href} onClick={() => setIsMobileOpen(false)}>
                       <div
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer",
                          isActive 
                            ? "bg-primary text-white" 
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent"
                        )}
                      >
                        <item.icon className="h-5 w-5" />
                        {item.name}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 min-h-screen pt-16 md:pt-0 p-6 md:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          {children}
        </div>
      </main>
    </div>
  );
}
