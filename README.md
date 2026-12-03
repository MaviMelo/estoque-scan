# EstoqueScan

Aplicativo mobile de controle de inventário com leitura de código de barras, desenvolvido com React Native e Expo.

---

## Sobre o Projeto

O EstoqueScan permite cadastrar, consultar e movimentar itens de estoque usando a **câmera do celular para ler códigos de barras**. Em vez de digitar manualmente o código de cada produto, o usuário aponta a câmera para o código e o app preenche o identificador automaticamente.

**Público-alvo:**
- Pequenos comerciantes (mercadinhos, papelarias, lojas de bairro)
- Responsáveis por almoxarifado escolar ou de escritório
- Uso pessoal/doméstico (despensa, ferramentas, coleções)

---

## Funcionalidades

| Funcionalidade | Status |
|---|---|
| Cadastro por leitura de código de barras | ✅ |
| Cadastro manual de produtos | ✅ |
| Lista de inventário com busca e filtro por categoria | ✅ |
| Detalhe, edição e exclusão de produtos | ✅ |
| Movimentação de estoque (entrada/saída) | ✅ |
| Gerenciamento de categorias (CRUD) | ✅ |
| Persistência local com SQLite | ✅ |
| Tratamento de código de barras já cadastrado | ✅ |
| Alerta visual de estoque baixo | ✅ |
| Data de validade com indicação por cor | ✅ |
| Histórico de movimentações | 🚧 |
| Exportar inventário em CSV | 🚧 |
| Tema escuro | 🚧 |
| Notificação local de estoque baixo | 🚧 |

---

## Tecnologias

- **React Native** 0.88.1
- **Expo** SDK 58
- **TypeScript** 6.0.3
- **Expo Router** — navegação baseada em arquivos
- **Expo SQLite** — banco de dados local
- **Expo Camera** — leitura de códigos de barras
- **React Native Community DateTimePicker** — seleção de datas

---

## Estrutura do Projeto

```
src/
├── app/                    # Telas (Expo Router)
│   ├── _layout.tsx         # Stack raiz + providers
│   ├── (tabs)/             # Navegação por abas
│   │   ├── index.tsx       # Inventário (lista de produtos)
│   │   ├── categories.tsx  # Gerenciamento de categorias
│   │   └── _layout.tsx     # Configuração das abas
│   ├── product/[id].tsx    # Editor de produto (criar/editar)
│   ├── movement/[id].tsx   # Movimentação de estoque
│   └── scanner.tsx         # Leitura de código de barras
├── components/             # Componentes reutilizáveis
│   ├── ProductListItem.tsx
│   ├── CategoryListItem.tsx
│   └── EmptyState.tsx
├── db/                     # Banco de dados
│   ├── connection.ts       # Conexão SQLite
│   └── schema.ts           # Criação das tabelas
├── hooks/                  # Contextos React
│   ├── productsContext.tsx
│   └── categoriesContext.tsx
├── models/                 # Tipos TypeScript
│   ├── product.ts
│   ├── category.ts
│   └── movement.ts
├── repositories/           # Acesso ao banco de dados
│   ├── productsRepository.ts
│   ├── categoriesRepository.ts
│   └── movementsRepository.ts
└── styles/
    └── global.ts           # Estilos globais
```

---

## Pré-requisitos

- **Node.js** 18 ou superior ([download](https://nodejs.org/))
- **npm** (vem com o Node.js) ou **yarn**
- **Expo CLI** (instalado globalmente ou via npx)
- **Expo Go** no smartphone ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) | [iOS](https://apps.apple.com/app/expo-go/id982107779))

---

## Instalação

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/estoque-scan.git
cd estoque-scan
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Instale o Expo CLI (opcional, mas recomendado)

```bash
npm install -g expo-cli
```

Ou use via `npx` sem instalar globalmente.

---

## Como Executar

### Opção 1: Expo Go no Smartphone (recomendado para desenvolvimento)

1. Inicie o servidor de desenvolvimento:

```bash
npx expo start
```

2. Abra o **Expo Go** no seu smartphone
3. Escaneie o QR Code que aparece no terminal
4. O app será carregado no seu dispositivo

**Dica:** Se o smartphone e o PC estiverem em redes diferentes, use:

```bash
npx expo start --tunnel
```

### Opção 2: Emulador Android (Android Studio)

1. Instale o [Android Studio](https://developer.android.com/studio)
2. Configure um emulador Android (AVD)
3. Execute:

```bash
npx expo start --android
```

### Opção 3: Simulador iOS (apenas macOS)

1. Instale o Xcode
2. Execute:

```bash
npx expo start --ios
```

### Opção 4: Navegador Web (limitado)

```bash
npx expo start --web
```

**Nota:** A leitura de código de barras não funciona no navegador.

---

## Scripts Disponíveis

| Comando | Descrição |
|---|---|
| `npx expo start` | Inicia o servidor de desenvolvimento |
| `npx expo start --android` | Abre no emulador Android |
| `npx expo start --ios` | Abre no simulador iOS |
| `npx expo start --web` | Abre no navegador |
| `npx expo start --tunnel` | Usa tunnel para conectar de outra rede |
| `npx tsc --noEmit` | Verifica erros de TypeScript |
| `npx expo lint` | Executa o linter |

---

## Build Standalone (APK/IPA)

Para gerar um instalável que funciona sem o servidor Expo:

### Android (APK)

```bash
# Instalar EAS CLI
npm install -g eas-cli

# Login na conta Expo
eas login

# Configurar o projeto
eas build:configure

# Gerar APK de desenvolvimento
eas build --platform android --profile development

# Gerar APK de produção
eas build --platform android --profile production
```

### iOS (IPA)

```bash
eas build --platform ios --profile production
```

---

## Banco de Dados

O app usa **SQLite** local. As tabelas são criadas automaticamente na primeira execução:

- `products` — produtos do inventário
- `categories` — categorias dos produtos
- `movements` — histórico de movimentações

O banco é persistido no dispositivo e funciona **offline**.

---

## Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

---

