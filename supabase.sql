create table public.items(
 id text primary key default gen_random_uuid()::text,
 kind text not null,
 data jsonb not null check(jsonb_typeof(data)='object'),
 owner uuid references auth.users on delete set null,
 created timestamptz default now()
);
alter table public.items enable row level security;
grant select,insert,update,delete on public.items to anon, authenticated, service_role;
create policy reading on public.items for select using (
 kind in ('Producto','Blog','Proyecto','Descarga','Empresa') or
 (owner=auth.uid() and kind in ('Venta','Licencia')));
create policy managing on public.items for all to authenticated using
 ((auth.jwt()->'app_metadata'->>'role')='admin') with check
 ((auth.jwt()->'app_metadata'->>'role')='admin');
insert into public.items(id,kind,data) values
('byte','Producto','{"nombre":"ByteTranslate","descripcion":"Traductor de escritorio con OCR, traducción en tiempo real y asistente de escritura inteligente.","funciones":"OCR, Traducción en vivo, Escritura inteligente"}'),
('empresa','Empresa','{}'),
('ocr','Blog','{"nombre":"Cómo traducir texto de una imagen con OCR","categoria":"Tutoriales","descripcion":"De la captura al texto editable en tres pasos.","texto":"1. Recorta la captura para dejar una sola columna de texto. Si hay dos idiomas, separa las regiones.\n\n2. Selecciona el idioma original en la herramienta OCR y revisa el resultado antes de traducir. Compara las cifras y las letras acentuadas con la imagen.\n\n3. Traduce por párrafos para conservar el contexto. Si es una interfaz, comprueba que las etiquetas quepan en sus botones.","destacado":"sí"}'),
('portal','Proyecto','{"nombre":"Portal TECNOBETO","imagen":"/tb.svg","categoria":"Páginas web","descripcion":"Catálogo de aplicaciones, servicios digitales y centro de descargas de TECNOBETO.","tecnologias":"React, TypeScript, Vite y Tailwind CSS","estado":"En desarrollo"}');
