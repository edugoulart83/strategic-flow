import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Plus, SearchX } from "lucide-react";
import { motion } from "framer-motion";

export function PageHeader({ title, description, action }: { title: string, description?: string, action?: ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">{title}</h1>
        {description && <p className="text-slate-500 mt-1">{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function StatusBadge({ status, className }: { status: string, className?: string }) {
  const styles: Record<string, string> = {
    not_started: "bg-slate-100 text-slate-600 border-slate-200",
    in_progress: "bg-blue-50 text-blue-700 border-blue-200",
    completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    cancelled: "bg-red-50 text-red-700 border-red-200",
    on_track: "bg-emerald-50 text-emerald-700 border-emerald-200",
    at_risk: "bg-amber-50 text-amber-700 border-amber-200",
    off_track: "bg-red-50 text-red-700 border-red-200",
    achieved: "bg-purple-50 text-purple-700 border-purple-200",
    proposed: "bg-slate-100 text-slate-600 border-slate-200",
    approved: "bg-blue-50 text-blue-700 border-blue-200",
    done: "bg-emerald-50 text-emerald-700 border-emerald-200",
    active: "bg-blue-50 text-blue-700 border-blue-200",
  };

  const labels: Record<string, string> = {
    not_started: "Não Iniciado",
    in_progress: "Em Progresso",
    completed: "Concluído",
    cancelled: "Cancelado",
    on_track: "No Prazo",
    at_risk: "Em Risco",
    off_track: "Atrasado",
    achieved: "Atingido",
    proposed: "Proposto",
    approved: "Aprovado",
    done: "Concluído",
    active: "Ativo"
  };

  return (
    <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold border", styles[status] || "bg-gray-100 text-gray-800", className)}>
      {labels[status] || status}
    </span>
  );
}

export function PriorityBadge({ priority, className }: { priority: string, className?: string }) {
  const styles: Record<string, string> = {
    high: "bg-red-100 text-red-700 border-red-200",
    medium: "bg-amber-100 text-amber-700 border-amber-200",
    low: "bg-emerald-100 text-emerald-700 border-emerald-200",
  };

  const labels: Record<string, string> = {
    high: "Alta",
    medium: "Média",
    low: "Baixa",
  };

  return (
    <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold border", styles[priority] || "bg-gray-100", className)}>
      {labels[priority] || priority}
    </span>
  );
}

export function AreaBadge({ area, className }: { area: string, className?: string }) {
  const styles: Record<string, string> = {
    marketing: "bg-purple-50 text-purple-700 border-purple-200",
    operations: "bg-blue-50 text-blue-700 border-blue-200",
    logistics: "bg-orange-50 text-orange-700 border-orange-200",
    hr: "bg-teal-50 text-teal-700 border-teal-200",
    finance: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  const labels: Record<string, string> = {
    marketing: "Marketing",
    operations: "Operações",
    logistics: "Logística",
    hr: "RH",
    finance: "Finanças",
  };

  return (
    <span className={cn("px-2.5 py-1 rounded-full text-xs font-semibold border", styles[area] || "bg-gray-100", className)}>
      {labels[area] || area}
    </span>
  );
}

export function EmptyState({ title, description, action }: { title: string, description: string, action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
        <SearchX className="w-8 h-8 text-slate-400" />
      </div>
      <h3 className="text-lg font-display font-semibold text-slate-900 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mb-6">{description}</p>
      {action}
    </div>
  );
}

export const FadeIn = ({ children, delay = 0, className }: { children: ReactNode, delay?: number, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay, ease: "easeOut" }}
    className={className}
  >
    {children}
  </motion.div>
);
