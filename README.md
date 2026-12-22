# NVX Gastro PDV

**Operação de salão, caixa, delivery e cozinha em um único ponto de venda.**

![React](https://img.shields.io/badge/React-19-20232A?logo=react) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript) ![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss)

## Visão geral

O NVX Gastro PDV é um sistema de operação para restaurantes e bares. Reúne frente de caixa, mapa de mesas, pedidos de salão e balcão, delivery, cardápio com ficha técnica, estoque, análise de CMV e Kitchen Display System (KDS).

A aplicação funciona no cliente, persiste o estado estruturado em `localStorage` e oferece exportação de relatórios CSV e backup JSON. Os dados de demonstração representam a casa brasileira contemporânea NVX Brasa & Bar. O controle de acesso por perfil adapta os módulos e os dados financeiros visíveis para cada função.

## Módulos

- **Dashboard operacional:** faturamento e meta diária, ticket médio, ocupação, fila de cozinha, SLA e gráficos SVG de canais e pagamentos.
- **Mapa de mesas:** salão principal, varanda e balcão, com comandas, reservas, transferência, pedido de conta e estado de limpeza.
- **PDV:** catálogo rápido, modificadores pagos, observações para cozinha, divisão de conta com pagamentos múltiplos, cálculo de troco e cupom térmico de 80 mm.
- **KDS por estação:** tickets de cozinha quente, chapa e grill, bar e sobremesas, com avanço de preparo, bump de estação, SLA e pausa rápida de itens.
- **Delivery e despacho:** board por etapa ou tabela, filtros combináveis, atribuição de entregador, contato por WhatsApp, avanço de entrega, cupom e CSV.
- **Cardápio e estoque:** CRUD de pratos, modificadores e fichas técnicas; saldos e mínimos de insumo; entradas, saídas, perdas e histórico de movimentações.
- **Frente de caixa e CMV:** turnos, suprimento, sangria, conferência de gaveta, rentabilidade por pedido e comparação de receita e CMV por categoria.
- **Configurações e backup:** dados do restaurante, SLAs do KDS, mesas, exportação e importação de backup JSON e restauração dos dados de demonstração.

## Engenharia

- TypeScript estrito e tipos explícitos para pedidos, pagamentos, cozinha, estoque, mesas, delivery e turnos.
- Ficha técnica vinculada a ingredientes para calcular CMV e baixar insumos no fechamento da conta.
- Cálculos reutilizáveis para totais, divisão por pessoa, pagamentos, troco, CMV, margem, caixa e SLA.
- Persistência local, exportação CSV com BOM UTF-8 e separador `;`, além de backup e restauração JSON.
- Perfis de acesso `admin`, `cashier` e `kitchen`, com áreas gerenciais e valores de custo restritos à administração na interface.
- Layout de impressão dedicado para cupom térmico de 80 mm.

## Perfis de acesso

| Perfil | Operação disponível |
| --- | --- |
| **Administrador** | Todos os módulos, cadastros, fichas técnicas, custos, CMV, caixa e configurações. |
| **Caixa / Salão** | Mesas, PDV, delivery, KDS, turnos de caixa e consulta de cardápio e estoque sem custos gerenciais. |
| **Cozinha (KDS)** | Fila por estação, avanço de preparo e disponibilidade rápida de pratos. |

## Estrutura

```text
src/
├── components/
│   ├── cashier/       # Turnos e análise de CMV
│   ├── catalog/       # Cardápio, fichas técnicas e estoque
│   ├── dashboard/     # Indicadores e gráficos SVG
│   ├── delivery/      # Despacho e acompanhamento de entregas
│   ├── kds/           # Tickets por estação
│   ├── layout/        # Sidebar e cabeçalho
│   ├── pos/           # Comandas, pagamento e cupom 80 mm
│   ├── settings/      # Restaurante, mesas e backup
│   ├── shared/        # Controles e modal acessível
│   └── tables/        # Mapa e ações de mesa
├── data/              # Dados iniciais
├── hooks/             # Store persistido em localStorage
├── types/             # Contratos do domínio gastronômico
└── utils/             # Métricas, formatação e exportação CSV
```

## Rodar localmente

```bash
git clone https://github.com/mvneves-dev/nvx-gastro-pdv.git
cd nvx-gastro-pdv
npm install
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
```

## Autor

[Marcus Vinícius Neves](https://github.com/mvneves-dev)
