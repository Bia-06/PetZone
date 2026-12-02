<p align="center">
  <img src="app/public/img/petzone-logo.png" alt="PetZone" width="360" />
</p>

<p align="center">
  Aplicativo de agendamento para pet shop: banho, tosa, consulta e vacinação na palma da mão.
</p>

<p align="center">
  <img alt="Angular" src="https://img.shields.io/badge/Angular-21-dd0031" />
  <img alt="Ionic" src="https://img.shields.io/badge/Ionic-9-3880ff" />
  <img alt="Capacitor" src="https://img.shields.io/badge/Capacitor-8-119eff" />
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-Express_5-339933" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e" />
</p>

---

## Sobre

O **PetZone** organiza o atendimento de um pet shop em um só lugar. O cliente cadastra seus pets e agenda serviços pelo celular; o balcão acompanha a agenda do dia, atualiza o andamento dos atendimentos e cadastra clientes.

Funciona no navegador e como aplicativo Android (APK).

## Funcionalidades

**Cliente**
- Criar conta em passos, com CPF validado e máscaras de CPF e telefone
- Cadastro de pets com foto (galeria ou câmera)
- Agendamento em 5 passos: pet, serviços (mais de um por horário), dia e horário, busca e entrega, confirmação
- Histórico de agendamentos anteriores e próximos, com cancelamento
- Meu perfil com endereço preenchido pelo CEP e troca de senha

**Balcão (administrador)**
- Agenda do dia com filtros por situação e troca de status
- Cadastro de clientes em passos, com senha provisória e troca obrigatória no primeiro acesso
- Busca de clientes por nome, e-mail ou telefone

## Tecnologias

| Camada | Tecnologias |
|---|---|
| App | Angular 21, Ionic 9, Capacitor 8, TypeScript, SCSS |
| API | Node.js, Express 5, TypeScript, JWT, bcryptjs |
| Dados | Supabase (PostgreSQL e Storage para as fotos dos pets) |

## Estrutura

```
PetShop/
├── api/                 API em Express
│   ├── src/routes/      auth, me, pets, appointments, clients
│   └── sql/             scripts do banco de dados
├── app/                 aplicativo em Angular + Ionic
│   ├── src/app/         telas (features), componentes e serviços
│   └── android/         projeto Android gerado pelo Capacitor
└── DOCUMENTACAO.md      documentação completa do projeto
```

## Como rodar

**Requisitos:** Node.js, npm e um projeto no [Supabase](https://supabase.com) com as tabelas criadas pelos scripts de `api/sql`.

### 1. API

Crie o arquivo `api/.env`:

```env
PORT=3333
JWT_SECRET=um-segredo-qualquer
SUPABASE_URL=https://SEU-PROJETO.supabase.co
SUPABASE_SERVICE_KEY=chave-secreta-do-projeto
```

```bash
cd api
npm install
npm run dev
```

### 2. App no navegador

```bash
cd app
npm install
npm start
```

Acesse `http://localhost:4200`. Administrador padrão: `admin@petshop.com` / `admin123`.

### 3. App no celular (Android)

1. Em `app/src/environments/environment.ts`, coloque o IP do computador na rede Wi-Fi.
2. Com o Android Studio instalado:
   ```bash
   cd app
   npm run build:android
   cd android
   ./gradlew assembleDebug
   ```
3. Instale no celular o arquivo `app/android/app/build/outputs/apk/debug/app-debug.apk`.

O celular precisa estar no mesmo Wi-Fi do computador, com a API rodando e a porta 3333 liberada no firewall.

## Documentação

Fluxo de agendamento, situações dos atendimentos, banco de dados, rotas da API e acessibilidade: veja [DOCUMENTACAO.md](DOCUMENTACAO.md).

## Equipe

Projeto acadêmico desenvolvido por:

- _Beatriz Pires_ ([@Bia-06](https://github.com/Bia-06))
- _Eduardo Toccini_ ([@Toccini](https://github.com/Toccini))
- _Gabriel Beneti_ ([@Beneti1234](https://github.com/Beneti1234))
- _Tamires Ledo_ ([@Tamires2018](https://github.com/Tamires2018))

Muito obrigado!
