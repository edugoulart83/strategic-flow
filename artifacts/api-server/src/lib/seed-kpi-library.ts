import { db, kpiLibraryTable } from "@workspace/db";
import { count } from "drizzle-orm";

const KPI_LIBRARY_DATA = [
  // VAREJO
  { name: "Ticket Médio", sector: "varejo", area: "finance", unit: "R$", description: "Valor médio por transação de venda", exampleTarget: "R$ 150" },
  { name: "Taxa de Conversão", sector: "varejo", area: "marketing", unit: "%", description: "Percentual de visitantes que realizam compra", exampleTarget: "5%" },
  { name: "Giro de Estoque", sector: "varejo", area: "operations", unit: "vezes/mês", description: "Quantas vezes o estoque é renovado por mês", exampleTarget: "4x/mês" },
  { name: "NPS - Net Promoter Score", sector: "varejo", area: "marketing", unit: "pontos", description: "Índice de satisfação e lealdade dos clientes", exampleTarget: "70 pontos" },
  { name: "Ruptura de Estoque", sector: "varejo", area: "logistics", unit: "%", description: "Percentual de produtos fora de estoque", exampleTarget: "< 2%" },
  { name: "Margem Bruta", sector: "varejo", area: "finance", unit: "%", description: "Percentual da receita após custo dos produtos vendidos", exampleTarget: "40%" },
  { name: "Faturamento Mensal", sector: "varejo", area: "finance", unit: "R$", description: "Receita total gerada no mês", exampleTarget: "R$ 1M" },
  { name: "EBITDA", sector: "varejo", area: "finance", unit: "R$", description: "Lucro antes de juros, impostos, depreciação e amortização", exampleTarget: "R$ 500k" },
  { name: "Custo de Aquisição de Cliente (CAC)", sector: "varejo", area: "marketing", unit: "R$", description: "Custo médio para adquirir um novo cliente", exampleTarget: "R$ 50" },
  { name: "Lifetime Value (LTV)", sector: "varejo", area: "marketing", unit: "R$", description: "Valor total gerado por cliente durante o relacionamento", exampleTarget: "R$ 1.500" },

  // SERVIÇOS
  { name: "Taxa de Retenção de Clientes", sector: "servicos", area: "marketing", unit: "%", description: "Percentual de clientes que renovam contrato", exampleTarget: "85%" },
  { name: "Tempo Médio de Atendimento", sector: "servicos", area: "operations", unit: "minutos", description: "Tempo médio para resolver uma solicitação", exampleTarget: "30 min" },
  { name: "Satisfação do Cliente (CSAT)", sector: "servicos", area: "marketing", unit: "pontos", description: "Nota média de satisfação dos clientes", exampleTarget: "4.5/5" },
  { name: "Receita Recorrente Mensal (MRR)", sector: "servicos", area: "finance", unit: "R$", description: "Receita previsível gerada mensalmente", exampleTarget: "R$ 200k" },
  { name: "Churn Rate", sector: "servicos", area: "marketing", unit: "%", description: "Taxa de cancelamento ou perda de clientes", exampleTarget: "< 3%" },
  { name: "Utilização de Capacidade", sector: "servicos", area: "operations", unit: "%", description: "Percentual da capacidade produtiva utilizada", exampleTarget: "80%" },
  { name: "Margem de Contribuição", sector: "servicos", area: "finance", unit: "%", description: "Percentual da receita que cobre custos fixos e gera lucro", exampleTarget: "60%" },

  // INDUSTRIA
  { name: "OEE - Eficiência Global do Equipamento", sector: "industria", area: "operations", unit: "%", description: "Disponibilidade × Performance × Qualidade do equipamento", exampleTarget: "85%" },
  { name: "Taxa de Defeitos (PPM)", sector: "industria", area: "operations", unit: "ppm", description: "Defeitos por milhão de peças produzidas", exampleTarget: "< 1000 ppm" },
  { name: "Lead Time de Produção", sector: "industria", area: "operations", unit: "dias", description: "Tempo total do processo produtivo", exampleTarget: "5 dias" },
  { name: "Custo por Unidade Produzida", sector: "industria", area: "finance", unit: "R$", description: "Custo médio de fabricação de cada unidade", exampleTarget: "R$ 25" },
  { name: "Índice de Retrabalho", sector: "industria", area: "operations", unit: "%", description: "Percentual de peças que precisam ser refeitas", exampleTarget: "< 1%" },
  { name: "Absenteísmo", sector: "industria", area: "hr", unit: "%", description: "Percentual de faltas não programadas dos colaboradores", exampleTarget: "< 3%" },
  { name: "Acidentes de Trabalho", sector: "industria", area: "hr", unit: "ocorrências", description: "Número de acidentes registrados no período", exampleTarget: "0" },

  // TECNOLOGIA
  { name: "Uptime do Sistema", sector: "tecnologia", area: "operations", unit: "%", description: "Disponibilidade dos sistemas e plataformas", exampleTarget: "99.9%" },
  { name: "Tempo de Resposta da API", sector: "tecnologia", area: "operations", unit: "ms", description: "Latência média das requisições à API", exampleTarget: "< 200ms" },
  { name: "Monthly Active Users (MAU)", sector: "tecnologia", area: "marketing", unit: "usuários", description: "Usuários únicos ativos no mês", exampleTarget: "10.000" },
  { name: "Taxa de Conversão Trial → Pago", sector: "tecnologia", area: "marketing", unit: "%", description: "Percentual de usuários trial que assinam o produto", exampleTarget: "15%" },
  { name: "ARPU - Receita Média por Usuário", sector: "tecnologia", area: "finance", unit: "R$", description: "Receita média gerada por usuário ativo", exampleTarget: "R$ 50" },
  { name: "Bugs Críticos em Produção", sector: "tecnologia", area: "operations", unit: "ocorrências", description: "Número de bugs críticos identificados no mês", exampleTarget: "0" },
  { name: "Velocidade do Sprint", sector: "tecnologia", area: "operations", unit: "story points", description: "Pontos de história entregues por sprint", exampleTarget: "40 pts" },

  // AGRONEGOCIO
  { name: "Produtividade por Hectare", sector: "agronegocio", area: "operations", unit: "ton/ha", description: "Produção total por área cultivada", exampleTarget: "8 ton/ha" },
  { name: "Custo de Produção por Saca", sector: "agronegocio", area: "finance", unit: "R$", description: "Custo médio para produzir uma saca de grão", exampleTarget: "R$ 80/sc" },
  { name: "Perdas no Transporte", sector: "agronegocio", area: "logistics", unit: "%", description: "Percentual de produto perdido no transporte", exampleTarget: "< 1%" },
  { name: "Custo Logístico sobre Faturamento", sector: "agronegocio", area: "logistics", unit: "%", description: "Percentual da receita gasto em logística", exampleTarget: "< 8%" },
  { name: "Índice de Conformidade do Produto", sector: "agronegocio", area: "operations", unit: "%", description: "Percentual de produto dentro dos padrões de qualidade", exampleTarget: "98%" },

  // SAUDE
  { name: "Taxa de Ocupação de Leitos", sector: "saude", area: "operations", unit: "%", description: "Percentual de leitos hospitalares ocupados", exampleTarget: "80%" },
  { name: "Tempo Médio de Internação", sector: "saude", area: "operations", unit: "dias", description: "Duração média da internação dos pacientes", exampleTarget: "4 dias" },
  { name: "Taxa de Reinternação (30 dias)", sector: "saude", area: "operations", unit: "%", description: "Percentual de pacientes que retornam em 30 dias", exampleTarget: "< 5%" },
  { name: "Satisfação do Paciente", sector: "saude", area: "marketing", unit: "pontos", description: "Nota média de satisfação dos pacientes", exampleTarget: "4.7/5" },
  { name: "Custo por Procedimento", sector: "saude", area: "finance", unit: "R$", description: "Custo médio de cada procedimento realizado", exampleTarget: "R$ 500" },
  { name: "Absenteísmo da Equipe", sector: "saude", area: "hr", unit: "%", description: "Taxa de ausência não programada dos profissionais", exampleTarget: "< 4%" },

  // CONSTRUCAO
  { name: "Margem de Lucro por Obra", sector: "construcao", area: "finance", unit: "%", description: "Margem líquida média por projeto executado", exampleTarget: "12%" },
  { name: "Índice de Desperdício de Materiais", sector: "construcao", area: "operations", unit: "%", description: "Percentual de material desperdiçado em relação ao total", exampleTarget: "< 5%" },
  { name: "Prazo de Entrega das Obras", sector: "construcao", area: "operations", unit: "%", description: "Percentual de obras entregues no prazo", exampleTarget: "90%" },
  { name: "Custo por m² Construído", sector: "construcao", area: "finance", unit: "R$/m²", description: "Custo médio de construção por metro quadrado", exampleTarget: "R$ 2.500/m²" },
  { name: "Taxa de Acidentes de Trabalho", sector: "construcao", area: "hr", unit: "por mil trabalh.", description: "Frequência de acidentes por mil trabalhadores", exampleTarget: "< 5" },
  { name: "Custo Logístico de Materiais", sector: "construcao", area: "logistics", unit: "%", description: "Percentual do custo total gasto em transporte de materiais", exampleTarget: "< 6%" },
];

export async function seedKpiLibraryIfEmpty(): Promise<void> {
  try {
    const [result] = await db.select({ total: count() }).from(kpiLibraryTable);
    if ((result?.total ?? 0) > 0) return;

    console.log("[seed] KPI library is empty — seeding...");
    await db.insert(kpiLibraryTable).values(KPI_LIBRARY_DATA);
    console.log(`[seed] Inserted ${KPI_LIBRARY_DATA.length} KPI library items.`);
  } catch (err) {
    console.error("[seed] Failed to seed KPI library:", err);
  }
}
