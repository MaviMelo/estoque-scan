# APRESENTACAO.md — Roteiro de Slides (EstoqueScan)

> Rascunho do texto de cada slide da apresentação do projeto.
> Itens entre `[colchetes]` são para preencher antes de apresentar.

---

## Slide 1 — Introdução: o grupo e o tema

**Título:** EstoqueScan — Controle de Inventário com Leitura de Código de Barras

- Disciplina: Desenvolvimento Mobile — Curso Técnico em Sistemas para Internet (TSI)
- Integrantes: `[nomes do grupo]`
- **Apontamento teórico do tema:**
  - **Gestão de estoque:** acompanhar entradas, saídas e saldo para não faltar nem acumular produto.
  - **Código de barras:** representação gráfica legível por máquina (ex.: EAN-13, usado no varejo); lido opticamente pela câmera.
  - **Desenvolvimento mobile:** apps que usam capacidades nativas do dispositivo — câmera, armazenamento local — para resolver problemas do dia a dia.

---

## Slide 2 — Contexto e problema

**Título:** O problema no mundo real

- Quem convive com isso:
  - Pequenos comerciantes (mercadinhos, papelarias, lojas de bairro);
  - Almoxarifados escolares e de escritório;
  - Controle doméstico (despensa, ferramentas, coleções).
- Como é feito hoje: **papel e planilhas**, conferência física lenta.
- Dores concretas:
  - Digitação manual de cada código → **lento e sujeito a erro**;
  - Estoque desatualizado → compras duplicadas ou falta de produto;
  - Sem registro de entrada/saída no momento da conferência.
- **Necessidade:** registrar o movimento no momento da conferência, com o mínimo de atrito — *escanear → registrar*.

---

## Slide 3 — Abordagem/Solução: o que é o EstoqueScan

**Título:** A solução: EstoqueScan

- Aplicativo **mobile, offline e 100% local** — sem servidor, sem login.
- **Fluxo central:** apontar a câmera para o código de barras → o app preenche o identificador automaticamente.
- Cadastro guiado pelo scanner, com fallback manual para itens sem código.

---

## Slide 4 — Abordagem/Solução: funcionalidades

**Título:** O que o app faz

- **Cadastrar por scanner** ou manualmente (item sem código de barras);
- **Inventário** com busca por nome/código e filtro por categoria;
- **Detalhe, edição e exclusão** de produtos;
- **Movimentação de estoque**: entrada e saída de unidades;
- **Categorias**: criar, renomear, excluir;
- **Código já cadastrado** → abre o produto existente em vez de duplicar;
- **Persistência local (SQLite)**: os dados sobrevivem a fechar o app e reiniciar o aparelho;
- **Alerta visual de estoque**: vermelho (zerado/vencido), amarelo (até o mínimo ou perto de vencer), verde (saudável).

---

## Slide 5 — Resultados

**Título:** Onde chegamos

- **Protótipo funcional** rodando em dispositivo real (via Expo Go).
- Funcionalidades essenciais **implementadas e testadas no aparelho**:
  - escanear → cadastrar → listar/buscar/filtrar → movimentar → editar/excluir;
  - dados persistindo corretamente.
- Em andamento / parcial:
  - Histórico de movimentações (a quantidade já muda; o registro falta);
  - Notificação local de estoque baixo (hoje: alerta visual na lista).
- **Estágio atual: protótipo acadêmico** — ainda não publicado em lojas de apps.
- Próximos passos: build standalone (EAS Build), notificações, histórico, exportar CSV, tema escuro.

---

## Slide 6 — Tecnologias usadas

**Título:** Stack técnico

| Tecnologia | Papel no projeto |
|---|---|
| **React Native + Expo (SDK 58)** | Base do app, cross-platform (Android/iOS) |
| **TypeScript** | Tipagem e menos erros em tempo de desenvolvimento |
| **expo-router** | Navegação baseada em arquivos (tabs + stack) |
| **expo-camera** | Leitura de código de barras — capacidade nativa central |
| **expo-sqlite** | Persistência local (SQL direto + camada de repositório) |
| **React Context + hooks** | Estado compartilhado entre telas |
| **Figma** | Mockups de referência da interface |

---

## Slide 7 — Conclusão

**Título:** Conclusão

- Entregue: o fluxo completo *escanear → cadastrar → movimentar*, offline, funcionando no aparelho.
- Aprendizados:
  - Integrar APIs nativas (câmera, SQLite) num fluxo real de uso;
  - Organizar o app em camadas (models → repository → hooks → telas);
  - Gerenciar escopo: essencial estável antes de estender.
- O EstoqueScan mostra que **um celular comum já resolve** o controle de estoque de quem não tem sistema de gestão.
- Obrigado! Perguntas?

---

## Observações de montagem (não é slide)

- Demonstração ao vivo: sugerida entre os Slides 4 e 5 (escanear um produto real e movimentar o estoque). Ter um plano B: `[vídeo/screenshots]` caso a câmera/projetor falhe.
- Total sugerido: 7 slides + demo (~10 min de apresentação).
- Screenshots recomendados: lista de inventário, tela do scanner, tela de movimentação, alerta visual de estoque baixo.
