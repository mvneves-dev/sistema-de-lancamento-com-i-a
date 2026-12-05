# Sistema de Lançamento Digital

> **Aplicação online:** [https://mvneves-dev.github.io/sistema-de-lancamento-com-i-a/](https://mvneves-dev.github.io/sistema-de-lancamento-com-i-a/)

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.19-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Recharts](https://img.shields.io/badge/Recharts-2.15.4-22B5BF)](https://recharts.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Aplicação web para planejar e acompanhar lançamentos digitais: organiza calendário, tarefas, peças de comunicação, interessados e vendas em um espaço local por lançamento.

## O Problema & A Solução

Um lançamento costuma espalhar datas, textos, aprovações e números por planilhas e ferramentas diferentes. Isso dificulta perceber o que está atrasado, qual peça ainda precisa de revisão e como cada lançamento está evoluindo.

Este sistema reúne esses registros em um fluxo operacional: o assistente de criação monta um calendário inicial, a mesa diária destaca tarefas e peças, o fiscal verifica afirmações sensíveis e os painéis resumem interessados e vendas cadastrados. A publicação, o envio de campanhas e o processamento de pagamentos continuam sob controle do operador e das ferramentas externas que ele já utiliza.

## Arquitetura & Decisões Técnicas

- **Local-First:** lançamentos, peças, tarefas, contatos, vendas e configurações são persistidos no `localStorage` do navegador. Alterações em outra aba são refletidas por `StorageEvent`. Não há servidor de aplicação ou sincronização entre dispositivos.
- **Domínio separado da interface:** regras de calendário, cálculo, datas, validação fiscal e vendas ficam em `src/lib`; telas React ficam em `src/telas` e componentes reutilizáveis em `src/components`.
- **Tipagem TypeScript:** entidades de domínio são definidas em `src/lib/tipos.ts`; o projeto usa TypeScript 5.6.3. A configuração atual do compilador não ativa `strict`.
- **Adaptador opcional de IA:** a reescrita de peças usa `fetch` para a API compatível com OpenAI Chat Completions, com URL e modelo configuráveis. O restante do fluxo funciona sem credenciais.
- **Operação manual explícita:** aprovar um texto não o publica nem o envia. Contatos e vendas são cadastrados no navegador; a página de inscrição local registra consentimentos e não processa pagamentos.

```mermaid
flowchart LR
    U[Operador] --> UI[Telas React]
    UI --> D[Domínio: calendário, fiscal, cálculos]
    D --> LS[(localStorage)]
    LS --> SY[StorageEvent entre abas]
    UI --> AI[Adaptador de IA opcional]
    AI --> API[API compatível com Chat Completions]
    UI --> PUB[Publicação e e-mail manuais]
```

## Funcionalidades & Fluxos Principais

- **Lançamentos:** criação guiada por oferta, datas, canais e metas; lista, duplicação e carregamento opcional de dados de demonstração.
- **Mesa de lançamento (Hoje):** filtra peças e tarefas de hoje, atrasadas ou dos próximos sete dias; permite copiar peças aprovadas e registrar publicação/envio manualmente.
- **Painel e Calendário:** acompanha marcos, indicadores calculados a partir dos registros e agenda de peças/tarefas por fase.
- **Peças:** calendário inicial com conteúdos para Instagram, e-mail, grupo de WhatsApp e página; edição, prévia, aprovação, cópia e fiscal da verdade. A IA pode reescrever texto quando configurada.
- **Página:** formulário local de interessados com registro de consentimento, além do estado e resumo da página textual do lançamento. Não é checkout hospedado.
- **Interessados:** busca, etapas do relacionamento, exportação CSV e registro manual de vendas.
- **Relatório:** resultados calculados dos dados registrados, incluindo conversões, vendas e origens.
- **Ajustes de IA:** salva API Key, Base URL e modelo no navegador e testa a conexão com uma chamada real.

## Stack Tecnológica

| Tecnologia | Papel | Justificativa |
|---|---|---|
| React 18 | Interface | Composição das telas e estado interativo. |
| TypeScript 5.6 | Tipagem | Modelagem das entidades e contratos da aplicação. |
| Vite 5 | Desenvolvimento e build | Servidor local e empacotamento da SPA. |
| Recharts 2 | Gráficos | Visualização dos dados do painel. |
| date-fns 3 | Datas | Cálculo e apresentação de datas do calendário. |
| lucide-react | Ícones | Ícones consistentes na navegação e ações. |
| react-router-dom, clsx, tailwind-merge | Dependências instaladas | Disponíveis no pacote para navegação e composição de classes. |

## Estrutura do Projeto

```text
src/
├── components/       # Elementos reutilizáveis e editor de peças
├── lib/              # Entidades, calendário, cálculos, fiscal e persistência de domínio
├── telas/            # Fluxos de lançamento, calendário, contatos, relatórios e ajustes
├── App.tsx           # Navegação e composição das telas
├── main.tsx          # Inicialização React
├── nucleo.ts         # Persistência local, arquivos e adaptador de IA
└── vite-env.d.ts     # Tipos das variáveis VITE_*
```

## Como Executar Localmente

```bash
git clone <URL_DO_REPOSITORIO>
cd sistema-de-lancamento-com-i-a
npm install
cp .env.example .env   # opcional; também é possível configurar pela tela Ajustes
npm run dev
```

Para gerar e validar o bundle de produção:

```bash
npm run build
```

As variáveis `VITE_OPENAI_API_KEY`, `VITE_OPENAI_BASE_URL` e `VITE_OPENAI_MODEL` são opcionais. Valores `VITE_*` podem ser incorporados ao bundle; em publicação pública, configure um proxy backend em vez de expor uma chave privada no navegador. O provedor precisa aceitar chamadas do navegador (CORS).

## Roadmap de Evolução

1. Criar uma API backend para sincronização segura entre usuários e dispositivos.
2. Integrar provedores de e-mail com gestão de consentimento, descadastro e retorno de entrega.
3. Conectar checkout e importar vendas com reconciliação idempotente.
4. Adicionar testes automatizados para calendário, fiscal da verdade e cálculos do relatório.
