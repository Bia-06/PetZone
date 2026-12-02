-- PetZone: perfil com endereço, primeiro acesso, foto do pet,
-- busca e entrega e vários serviços por agendamento.
-- Rode uma vez no Supabase: SQL Editor -> New query -> colar -> Run.

-- Usuários: troca de senha obrigatória no primeiro acesso + endereço
alter table users add column if not exists must_change_password boolean not null default false;
alter table users add column if not exists address_zip        text;
alter table users add column if not exists address_street     text;
alter table users add column if not exists address_number     text;
alter table users add column if not exists address_complement text;
alter table users add column if not exists address_district   text;
alter table users add column if not exists address_city       text;
alter table users add column if not exists address_state      text;

-- CPF único (vários nulos continuam permitidos para contas antigas)
create unique index if not exists users_cpf_unique on users(cpf) where cpf is not null;

-- Pets: foto
alter table pets add column if not exists photo_url text;

-- Agendamentos: busca e entrega no endereço do cliente
alter table appointments add column if not exists pickup boolean not null default false;
alter table appointments add column if not exists pickup_address text;

-- Vários serviços no mesmo agendamento
create table if not exists appointment_services (
  appointment_id integer not null references appointments(id) on delete cascade,
  service_id     integer not null references services(id),
  primary key (appointment_id, service_id)
);

-- Agendamentos antigos: copia o serviço único para a tabela nova
insert into appointment_services (appointment_id, service_id)
select id, service_id from appointments
on conflict do nothing;

-- Mesma segurança das outras tabelas: só a API (service_role) acessa
alter table appointment_services enable row level security;
grant select, insert, update, delete on appointment_services to service_role;
