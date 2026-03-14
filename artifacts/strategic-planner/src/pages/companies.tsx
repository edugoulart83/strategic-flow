import { useState } from "react";
import { Link } from "wouter";
import { useListCompanies, useCreateCompany, getListCompaniesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { PageHeader, EmptyState, FadeIn } from "@/components/ui-helpers";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, Plus, ArrowRight, Factory, MapPin } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";

const createCompanySchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  sector: z.string().min(1, "Setor é obrigatório"),
  size: z.string().min(1, "Tamanho é obrigatório"),
  city: z.string().optional(),
  state: z.string().optional(),
});

type CreateCompanyForm = z.infer<typeof createCompanySchema>;

export default function CompaniesPage() {
  const { data: companies, isLoading } = useListCompanies();
  const queryClient = useQueryClient();
  const createMutation = useCreateCompany();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<CreateCompanyForm>({
    resolver: zodResolver(createCompanySchema),
  });

  const onSubmit = (data: CreateCompanyForm) => {
    createMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCompaniesQueryKey() });
        setOpen(false);
        reset();
        toast({ title: "Empresa criada com sucesso!" });
      },
      onError: () => {
        toast({ title: "Erro ao criar empresa", variant: "destructive" });
      }
    });
  };

  return (
    <Layout>
      <PageHeader 
        title="Empresas" 
        description="Gerencie as empresas e seus planejamentos estratégicos."
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/25 rounded-xl px-6">
                <Plus className="w-4 h-4 mr-2" />
                Nova Empresa
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] rounded-2xl">
              <DialogHeader>
                <DialogTitle className="font-display text-xl">Cadastrar Nova Empresa</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome da Empresa</Label>
                  <Input id="name" {...register("name")} className="rounded-xl" placeholder="Ex: Tech Solutions Ltda" />
                  {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="sector">Setor</Label>
                    <Select onValueChange={(v) => setValue("sector", v)}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Tecnologia">Tecnologia</SelectItem>
                        <SelectItem value="Varejo">Varejo</SelectItem>
                        <SelectItem value="Indústria">Indústria</SelectItem>
                        <SelectItem value="Serviços">Serviços</SelectItem>
                        <SelectItem value="Saúde">Saúde</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.sector && <p className="text-sm text-red-500">{errors.sector.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="size">Tamanho</Label>
                    <Select onValueChange={(v) => setValue("size", v)}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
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
                    <Label htmlFor="city">Cidade</Label>
                    <Input id="city" {...register("city")} className="rounded-xl" placeholder="Ex: São Paulo" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">Estado</Label>
                    <Input id="state" {...register("state")} className="rounded-xl" placeholder="Ex: SP" />
                  </div>
                </div>
                <div className="pt-4 flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">Cancelar</Button>
                  <Button type="submit" disabled={createMutation.isPending} className="rounded-xl bg-primary">
                    {createMutation.isPending ? "Salvando..." : "Salvar Empresa"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="h-48 bg-slate-100 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : companies?.length === 0 ? (
        <EmptyState 
          title="Nenhuma empresa cadastrada" 
          description="Comece adicionando sua primeira empresa para iniciar o planejamento estratégico."
          action={<Button onClick={() => setOpen(true)} className="rounded-xl"><Plus className="w-4 h-4 mr-2"/> Adicionar Empresa</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies?.map((company, i) => (
            <FadeIn key={company.id} delay={i * 0.1}>
              <Link href={`/companies/${company.id}/dashboard`}>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 group cursor-pointer h-full flex flex-col relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full -z-0 group-hover:bg-primary/10 transition-colors"></div>
                  
                  <div className="flex items-start justify-between mb-4 relative z-10">
                    <div className="w-12 h-12 bg-slate-100 text-slate-700 rounded-xl flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors shadow-sm">
                      <Building2 className="w-6 h-6" />
                    </div>
                  </div>
                  
                  <h3 className="font-display text-xl font-bold text-slate-900 mb-1 group-hover:text-primary transition-colors line-clamp-1">
                    {company.name}
                  </h3>
                  
                  <div className="flex flex-col gap-2 mt-4 text-sm text-slate-500 relative z-10">
                    <div className="flex items-center gap-2">
                      <Factory className="w-4 h-4" />
                      <span>{company.sector} &bull; {company.size}</span>
                    </div>
                    {(company.city || company.state) && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{[company.city, company.state].filter(Boolean).join(', ')}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-auto pt-6 flex items-center text-primary text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                    Acessar Workspace <ArrowRight className="w-4 h-4 ml-1" />
                  </div>
                </div>
              </Link>
            </FadeIn>
          ))}
        </div>
      )}
    </Layout>
  );
}
