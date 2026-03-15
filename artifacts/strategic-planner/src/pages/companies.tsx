import { useState } from "react";
import { Link } from "wouter";
import {
  useListCompanies,
  useCreateCompany,
  useUpdateCompany,
  useDeleteCompany,
  getListCompaniesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { PageHeader, EmptyState, FadeIn } from "@/components/ui-helpers";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2, Plus, ArrowRight, Factory, MapPin, Pencil, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";

const companySchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  sector: z.string().min(1, "Setor é obrigatório"),
  size: z.string().min(1, "Tamanho é obrigatório"),
  city: z.string().optional(),
  state: z.string().optional(),
});

type CompanyForm = z.infer<typeof companySchema>;

type EditingCompany = { id: number } & CompanyForm;

export default function CompaniesPage() {
  const { data: companies, isLoading } = useListCompanies();
  const queryClient = useQueryClient();
  const createMutation = useCreateCompany();
  const updateMutation = useUpdateCompany();
  const deleteMutation = useDeleteCompany();
  const { toast } = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<EditingCompany | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const createForm = useForm<CompanyForm>({ resolver: zodResolver(companySchema) });
  const editForm = useForm<CompanyForm>({ resolver: zodResolver(companySchema) });

  const onCreateSubmit = (data: CompanyForm) => {
    createMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCompaniesQueryKey() });
        setCreateOpen(false);
        createForm.reset();
        toast({ title: "Empresa criada com sucesso!" });
      },
      onError: () => toast({ title: "Erro ao criar empresa", variant: "destructive" }),
    });
  };

  const openEdit = (company: EditingCompany, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingCompany(company);
    editForm.reset({
      name: company.name,
      sector: company.sector,
      size: company.size,
      city: company.city ?? "",
      state: company.state ?? "",
    });
  };

  const onEditSubmit = (data: CompanyForm) => {
    if (!editingCompany) return;
    updateMutation.mutate({ id: editingCompany.id, data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCompaniesQueryKey() });
        setEditingCompany(null);
        toast({ title: "Empresa atualizada com sucesso!" });
      },
      onError: () => toast({ title: "Erro ao atualizar empresa", variant: "destructive" }),
    });
  };

  const confirmDelete = () => {
    if (!deletingId) return;
    deleteMutation.mutate({ id: deletingId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCompaniesQueryKey() });
        setDeletingId(null);
        toast({ title: "Empresa removida." });
      },
      onError: () => toast({ title: "Erro ao remover empresa", variant: "destructive" }),
    });
  };

  const CompanyFormFields = ({
    form,
    onCancel,
    isPending,
    submitLabel,
    onSubmitHandler,
  }: {
    form: ReturnType<typeof useForm<CompanyForm>>;
    onCancel: () => void;
    isPending: boolean;
    submitLabel: string;
    onSubmitHandler: (data: CompanyForm) => void;
  }) => {
    const { register, handleSubmit, formState: { errors }, setValue } = form;
    return (
      <form onSubmit={handleSubmit(onSubmitHandler)} className="space-y-4 mt-4">
        <div className="space-y-2">
          <Label>Nome da Empresa</Label>
          <Input {...register("name")} className="rounded-xl" placeholder="Ex: Tech Solutions Ltda" />
          {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Setor</Label>
            <Select onValueChange={(v) => setValue("sector", v)} defaultValue={form.getValues("sector")}>
              <SelectTrigger className="rounded-xl"><SelectValue placeholder="Selecione..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Tecnologia">Tecnologia</SelectItem>
                <SelectItem value="Varejo">Varejo</SelectItem>
                <SelectItem value="Indústria">Indústria</SelectItem>
                <SelectItem value="Serviços">Serviços</SelectItem>
                <SelectItem value="Saúde">Saúde</SelectItem>
                <SelectItem value="Construção">Construção</SelectItem>
                <SelectItem value="Agronegócio">Agronegócio</SelectItem>
              </SelectContent>
            </Select>
            {errors.sector && <p className="text-sm text-red-500">{errors.sector.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>Tamanho</Label>
            <Select onValueChange={(v) => setValue("size", v)} defaultValue={form.getValues("size")}>
              <SelectTrigger className="rounded-xl"><SelectValue placeholder="Selecione..." /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Micro (1-9)">Micro (1-9 func.)</SelectItem>
                <SelectItem value="Pequena (10-49)">Pequena (10-49 func.)</SelectItem>
                <SelectItem value="Média (50-249)">Média (50-249 func.)</SelectItem>
                <SelectItem value="Grande (250+)">Grande (250+ func.)</SelectItem>
              </SelectContent>
            </Select>
            {errors.size && <p className="text-sm text-red-500">{errors.size.message}</p>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Cidade</Label>
            <Input {...register("city")} className="rounded-xl" placeholder="Ex: São Paulo" />
          </div>
          <div className="space-y-2">
            <Label>Estado</Label>
            <Input {...register("state")} className="rounded-xl" placeholder="Ex: SP" />
          </div>
        </div>
        <div className="pt-4 flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onCancel} className="rounded-xl">Cancelar</Button>
          <Button type="submit" disabled={isPending} className="rounded-xl bg-primary">
            {isPending ? "Salvando..." : submitLabel}
          </Button>
        </div>
      </form>
    );
  };

  return (
    <Layout>
      <PageHeader
        title="Empresas"
        description="Gerencie as empresas e seus planejamentos estratégicos."
        action={
          <Button
            className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25 rounded-xl px-6"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Empresa
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-48 bg-slate-100 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : companies?.length === 0 ? (
        <EmptyState
          title="Nenhuma empresa cadastrada"
          description="Comece adicionando sua primeira empresa para iniciar o planejamento estratégico."
          action={
            <Button onClick={() => setCreateOpen(true)} className="rounded-xl">
              <Plus className="w-4 h-4 mr-2" /> Adicionar Empresa
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies?.map((company, i) => (
            <FadeIn key={company.id} delay={i * 0.1}>
              <div className="relative group">
                {/* Action buttons */}
                <div className="absolute top-3 right-3 z-20 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) =>
                      openEdit(
                        {
                          id: company.id,
                          name: company.name,
                          sector: company.sector ?? "",
                          size: company.size ?? "",
                          city: company.city ?? "",
                          state: company.state ?? "",
                        },
                        e
                      )
                    }
                    className="p-1.5 bg-white rounded-lg shadow-sm border border-slate-200 text-slate-500 hover:text-blue-600 hover:border-blue-200 transition-colors"
                    title="Editar empresa"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setDeletingId(company.id);
                    }}
                    className="p-1.5 bg-white rounded-lg shadow-sm border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 transition-colors"
                    title="Excluir empresa"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <Link href={`/companies/${company.id}/dashboard`}>
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 cursor-pointer h-full flex flex-col relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full -z-0 group-hover:bg-primary/10 transition-colors" />

                    <div className="flex items-start justify-between mb-4 relative z-10">
                      <div className="w-12 h-12 bg-slate-100 text-slate-700 rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors shadow-sm">
                        <Building2 className="w-6 h-6" />
                      </div>
                    </div>

                    <h3 className="font-display text-xl font-bold text-slate-900 mb-1 group-hover:text-primary transition-colors line-clamp-1 pr-16">
                      {company.name}
                    </h3>

                    <div className="flex flex-col gap-2 mt-4 text-sm text-slate-500 relative z-10">
                      {(company.sector || company.size) && (
                        <div className="flex items-center gap-2">
                          <Factory className="w-4 h-4" />
                          <span>{[company.sector, company.size].filter(Boolean).join(" • ")}</span>
                        </div>
                      )}
                      {(company.city || company.state) && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          <span>{[company.city, company.state].filter(Boolean).join(", ")}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-auto pt-6 flex items-center text-primary text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                      Acessar Workspace <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                  </div>
                </Link>
              </div>
            </FadeIn>
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Cadastrar Nova Empresa</DialogTitle>
          </DialogHeader>
          <CompanyFormFields
            form={createForm}
            onCancel={() => { setCreateOpen(false); createForm.reset(); }}
            isPending={createMutation.isPending}
            submitLabel="Salvar Empresa"
            onSubmitHandler={onCreateSubmit}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingCompany} onOpenChange={(v) => { if (!v) setEditingCompany(null); }}>
        <DialogContent className="sm:max-w-[500px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Editar Empresa</DialogTitle>
          </DialogHeader>
          <CompanyFormFields
            form={editForm}
            onCancel={() => setEditingCompany(null)}
            isPending={updateMutation.isPending}
            submitLabel="Salvar Alterações"
            onSubmitHandler={onEditSubmit}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={(v) => { if (!v) setDeletingId(null); }}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir empresa?</AlertDialogTitle>
            <AlertDialogDescription>
              Essa ação é permanente e removerá todos os dados desta empresa — SWOT, KPIs, OKRs, planos e relatórios. Não é possível desfazer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="rounded-xl bg-red-600 hover:bg-red-700 text-white"
            >
              Sim, excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
