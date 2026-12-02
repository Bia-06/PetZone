# PetZone: documentação do projeto

## 1. Apresentação do projeto

O PetZone é um aplicativo para organizar o atendimento de um pet shop. Ele reúne em um só lugar o cadastro de clientes, dos animais de estimação e o agendamento de serviços. A solução tem duas áreas:

- **Área do cliente**: para cadastrar os pets, agendar serviços e acompanhar os atendimentos.
- **Área administrativa (balcão)**: para acompanhar a agenda do dia, atualizar o andamento dos atendimentos e cadastrar clientes.

O aplicativo funciona no navegador e também pode ser instalado em celulares Android (APK gerado com Capacitor).

## 2. Objetivo e organização

O objetivo é simplificar o agendamento e centralizar as informações do atendimento. As duas áreas foram pensadas primeiro para o celular, com navegação por uma barra de abas na parte de baixo da tela, e também se adaptam a telas maiores, como o computador do balcão.

## 3. Funcionalidades

### 3.1 Acesso e conta

- **Entrar** com e-mail e senha, com opção de mostrar a senha digitada.
- **Criar conta** em três passos: dados pessoais (nome e CPF), contato (e-mail e telefone) e senha.
- **CPF obrigatório** e validado pelos dígitos verificadores. Não é possível ter duas contas com o mesmo CPF ou e-mail.
- **Máscaras** de digitação para CPF, telefone e CEP.
- **Esqueci minha senha**: gera um link de redefinição válido por 30 minutos.
- **Primeiro acesso**: clientes cadastrados no balcão recebem uma senha provisória e, ao entrar pela primeira vez, são levados a criar uma senha própria antes de usar o app.

### 3.2 Área do cliente

Navegação inferior com quatro abas: **Início**, **Meus pets**, **Agendar** e **Histórico**. No cabeçalho há atalhos para **Meu perfil** e **Sair**.

- **Início**: saudação, botão de agendamento, próximos agendamentos (com opção de cancelar) e lista dos pets.
- **Meus pets**: cadastro e consulta dos pets (nome, espécie, raça, peso, data de nascimento, cuidados especiais e foto). A foto pode ser escolhida da galeria ou tirada na hora, e é reduzida no próprio aparelho antes do envio.
- **Agendar**: fluxo em cinco passos (detalhado na seção 4).
- **Histórico**: abas **Anteriores** (padrão) e **Próximos**, com agendamentos agrupados por mês, resumo dos atendimentos concluídos, opção de cancelar os próximos e de "agendar de novo" a partir dos anteriores.
- **Meu perfil**: edição de nome, CPF e telefone; endereço para busca e entrega (preenchido automaticamente a partir do CEP); troca de senha.

### 3.3 Área administrativa (balcão)

Navegação inferior com duas abas: **Agenda** e **Clientes**.

- **Agenda**: navegação entre dias, resumo do dia (quantidade de agendamentos, atendimentos pendentes e valor previsto), filtros por situação e troca do status de cada atendimento. Cada linha mostra horário, pet, serviços, tutor, telefone, observações e se há busca e entrega.
- **Clientes**: cadastro em quatro passos (dados, contato, endereço opcional e revisão) e lista de clientes com busca por nome, e-mail ou telefone. A conta é criada com a senha provisória `petzone123`, que o cliente troca no primeiro acesso.

## 4. Processo de agendamento

O agendamento é feito em cinco passos, com indicador de progresso:

1. **Pet**: escolher o pet que será atendido (ou cadastrar um novo ali mesmo).
2. **Serviços**: escolher um ou mais serviços (Banho, Tosa, Consulta, Vacinação). O total de valor e de duração aparece na hora. Todos os serviços escolhidos são feitos no mesmo horário.
3. **Dia e horário**: calendário com os próximos 60 dias e grade de horários. O pet shop atende de segunda a sábado, das 8h às 18h (horários das 8h às 11h e das 13h às 17h). Domingos ficam bloqueados e horários ocupados ou já passados aparecem desabilitados.
4. **Entrega**: "Levo até a loja" ou "Busca e entrega". Na busca e entrega é usado o endereço do perfil; se ainda não houver, o cliente pode preenchê-lo nesse passo.
5. **Confirmação**: resumo com pet, serviços, data, horário, forma de entrega e valor total, além de um campo opcional de observações para a equipe.

Se outro cliente ocupar o horário enquanto o agendamento está sendo feito, o app avisa e volta para a escolha de horário já atualizada.

## 5. Situações dos agendamentos

| Situação | Significado |
|---|---|
| Confirmado | Agendamento registrado e aguardando o atendimento. |
| Em andamento | Serviço iniciado. |
| Concluído | Atendimento finalizado. |
| Cancelado | Agendamento cancelado pelo cliente ou pelo balcão. |

Para o cliente, um agendamento cuja data já passou, mas que ainda não foi marcado como concluído pelo balcão, aparece como **Aguardando conclusão**.

## 6. Tecnologias utilizadas

**Frontend (pasta `app`)**
- Angular 21, Ionic 9 e TypeScript, com SCSS.
- Capacitor 8, para gerar o aplicativo Android, e Capacitor Preferences, para guardar a sessão no aparelho.
- Fontes Inter, DM Sans e Nunito (instaladas localmente, funcionam sem internet).
- Ícones Ionicons (versões de contorno).

**Backend (pasta `api`)**
- Node.js, TypeScript e Express 5.
- Autenticação própria com senhas criptografadas (bcryptjs) e sessões por token JWT.
- Supabase: banco de dados PostgreSQL e armazenamento das fotos dos pets (Supabase Storage). A API acessa o Supabase por HTTPS.

**Serviços externos**
- ViaCEP, para preencher o endereço a partir do CEP.

## 7. Arquitetura

```
App (Angular + Ionic)  ──HTTP + token JWT──▶  API (Express)  ──HTTPS──▶  Supabase (banco + fotos)
```

O aplicativo nunca acessa o banco diretamente: todas as operações passam pela API, que valida os dados e as permissões de cada perfil (cliente ou administrador).

### 7.1 Banco de dados

| Tabela | Conteúdo |
|---|---|
| `users` | Clientes e administradores: nome, e-mail, telefone, CPF, senha criptografada, perfil, endereço e indicação de primeiro acesso. |
| `pets` | Pets de cada cliente, com foto. |
| `services` | Serviços oferecidos, com duração e preço. |
| `appointments` | Agendamentos: cliente, pet, data e hora, situação, observações e busca e entrega. |
| `appointment_services` | Serviços de cada agendamento (permite mais de um serviço por horário). |

Os scripts de criação e atualização das tabelas ficam em `api/sql`.

### 7.2 Rotas da API

| Rota | Uso |
|---|---|
| `POST /auth/register`, `POST /auth/login` | Criar conta e entrar. |
| `POST /auth/forgot-password`, `POST /auth/reset-password` | Recuperação de senha. |
| `POST /auth/change-password` | Trocar senha (primeiro acesso e perfil). |
| `GET /me`, `PATCH /me` | Ler e atualizar o perfil. |
| `GET /pets`, `POST /pets`, `DELETE /pets/:id`, `POST /pets/:id/photo` | Pets do cliente e foto. |
| `GET /appointments/services`, `GET /appointments/slots` | Serviços e horários livres de um dia. |
| `GET /appointments/mine`, `POST /appointments`, `PATCH /appointments/:id/cancel` | Agendamentos do cliente. |
| `GET /appointments/admin`, `PATCH /appointments/admin/:id/status` | Agenda do dia e troca de status (administrador). |
| `GET /clients`, `POST /clients` | Busca e cadastro de clientes (administrador). |

## 8. Identidade visual e acessibilidade

- Visual claro e limpo, com o roxo da marca PetZone, cartões com cantos arredondados, botões em formato de pílula e fotos de pets.
- Cada serviço tem uma cor própria (Banho em azul, Tosa em laranja, Consulta em verde e Vacinação em rosa), sempre acompanhada do nome e de um ícone.
- Contraste de cores dentro do nível AA das diretrizes WCAG.
- Rótulos em todos os campos, mensagens de erro que explicam como corrigir e situações sempre escritas por extenso (não dependem só de cor).
- Navegação por teclado com foco visível, avisos lidos por leitores de tela e áreas de toque de pelo menos 44 px.
- Idioma da página definido como português e respeito à configuração de reduzir movimento do sistema.

## 9. Instalação e execução

### 9.1 Requisitos
- Node.js e npm.
- Um projeto no Supabase com as tabelas criadas a partir dos scripts de `api/sql`.

### 9.2 API (pasta `api`)

Crie o arquivo `api/.env` com:

```
PORT=3333
JWT_SECRET=um-segredo-qualquer
SUPABASE_URL=https://SEU-PROJETO.supabase.co
SUPABASE_SERVICE_KEY=chave-secreta-do-projeto
```

Depois rode:

```bash
npm install
npm run dev
```

Na primeira execução, a API cadastra os serviços, o administrador padrão (`admin@petshop.com` / `admin123`) e cria a pasta de fotos dos pets.

### 9.3 App no navegador (pasta `app`)

```bash
npm install
npm start
```

O app fica disponível em `http://localhost:4200/`.

### 9.4 App no celular Android

1. Em `app/src/environments/environment.ts`, coloque o IP do computador na rede Wi-Fi (exemplo: `http://192.168.0.4:3333`).
2. Com o Android Studio instalado (ele fornece o Android SDK), rode na pasta `app`:
   ```bash
   npm run build:android
   cd android
   ./gradlew assembleDebug
   ```
3. O APK é gerado em `app/android/app/build/outputs/apk/debug/app-debug.apk`. Basta copiá-lo para o celular e instalar.
4. O celular precisa estar no mesmo Wi-Fi do computador, com a API rodando e a porta 3333 liberada no firewall.

## 10. Ferramentas utilizadas no desenvolvimento

Durante o desenvolvimento, a equipe utilizou um assistente de inteligência artificial (Claude, da Anthropic) como apoio na escrita de código, na revisão de acessibilidade e na configuração do ambiente. As decisões sobre funcionalidades, telas e identidade visual, bem como os testes no navegador e no celular, foram conduzidos pela equipe.

## 11. Considerações finais

Esta documentação foi feita a partir do código-fonte do aplicativo e da API. Todas as funcionalidades descritas estão implementadas e foram testadas no navegador e em um celular Android.
