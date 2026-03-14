import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Target,
  Compass,
  Crosshair,
  TrendingUp,
  BarChart2,
  ListTodo,
  Library,
  Briefcase,
  FileText,
  Building2,
  ChevronLeft,
  ArrowLeft
} from "lucide-react";
import { useGetCompany } from "@workspace/api-client-react";
import { Skeleton } from "./ui/skeleton";

interface LayoutProps {
  children: ReactNode;
  companyId?: number;
}

export function Layout({ children, companyId }: LayoutProps) {
  const [location] = useLocation();

  const { data: company, isLoading } = useGetCompany(companyId || 0, {
    query: { enabled: !!companyId }
  });

  if (!companyId) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="h-16 bg-white border-b border-border flex items-center px-6 shadow-sm sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-display font-bold">
              SP
            </div>
            <h1 className="font-display font-bold text-xl text-foreground tracking-tight">Strategic Planner</h1>
          </div>
        </header>
        <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8">
          {children}
        </main>
      </div>
    );
  }

  const navItems = [
    { href: `/companies/${companyId}/dashboard`, label: "Dashboard", icon: LayoutDashboard },
    { href: `/companies/${companyId}/mission-vision`, label: "Missão, Visão e Valores", icon: Compass },
    { href: `/companies/${companyId}/swot`, label: "Análise SWOT", icon: Crosshair },
    { href: `/companies/${companyId}/strategies`, label: "Motor Estratégico", icon: Target },
    { href: `/companies/${companyId}/objectives`, label: "Objetivos", icon: Briefcase },
    { href: `/companies/${companyId}/kpis`, label: "KPIs", icon: TrendingUp },
    { href: `/companies/${companyId}/kpi-library`, label: "Biblioteca KPIs", icon: Library },
    { href: `/companies/${companyId}/okrs`, label: "OKRs", icon: Target },
    { href: `/companies/${companyId}/action-plans`, label: "Planos de Ação", icon: ListTodo },
    { href: `/companies/${companyId}/pdca`, label: "PDCA", icon: Building2 },
    { href: `/companies/${companyId}/report`, label: "Relatório", icon: FileText },
  ];

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-64 bg-sidebar flex-shrink-0 flex flex-col fixed h-full z-20">
        <div className="h-16 flex items-center px-6 border-b border-sidebar-border/50">
          <Link href="/" className="flex items-center gap-2 text-sidebar-foreground hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4 text-sidebar-muted" />
            <span className="font-display font-semibold tracking-tight">Todas as Empresas</span>
          </Link>
        </div>

        <div className="p-6 border-b border-sidebar-border/50">
          {isLoading ? (
            <Skeleton className="h-6 w-32 bg-sidebar-accent rounded-md mb-2" />
          ) : (
            <h2 className="text-xl font-display font-bold text-white truncate" title={company?.name}>
              {company?.name}
            </h2>
          )}
          <p className="text-xs text-sidebar-foreground/70 uppercase tracking-wider font-semibold mt-1">
            Workspace
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto fancy-scrollbar py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href || location.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group text-sm font-medium",
                  isActive
                    ? "bg-sidebar-primary text-white shadow-md shadow-primary/20"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-white"
                )}
              >
                <Icon className={cn("w-4 h-4", isActive ? "text-white" : "text-sidebar-foreground/70 group-hover:text-white")} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-sidebar-border/50">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-indigo-400 flex items-center justify-center shadow-lg">
                <span className="text-xs font-bold text-white">SP</span>
             </div>
             <div>
                <p className="text-xs font-medium text-white">Strategic Planner</p>
                <p className="text-[10px] text-sidebar-foreground/60">Consultoria V1.0</p>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-border flex items-center px-8 sticky top-0 z-10">
          <h2 className="font-display font-semibold text-lg text-slate-800">
            {navItems.find(i => location === i.href || location.startsWith(i.href + "/"))?.label || "Workspace"}
          </h2>
        </header>
        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
