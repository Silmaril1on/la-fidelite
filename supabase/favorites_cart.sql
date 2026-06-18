alter table public.favorites enable row level security;

drop policy if exists "Users can view their own favorites" on public.favorites;
create policy "Users can view their own favorites"
on public.favorites
for select
using (auth.uid() = user_id);

drop policy if exists "Users can create their own favorites" on public.favorites;
create policy "Users can create their own favorites"
on public.favorites
for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own favorites" on public.favorites;
create policy "Users can delete their own favorites"
on public.favorites
for delete
using (auth.uid() = user_id);

drop policy if exists "Users can update their own favorites" on public.favorites;
create policy "Users can update their own favorites"
on public.favorites
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

alter table public.cart_items enable row level security;

drop policy if exists "Users can view their own cart items" on public.cart_items;
create policy "Users can view their own cart items"
on public.cart_items
for select
using (auth.uid() = user_id);

drop policy if exists "Users can create their own cart items" on public.cart_items;
create policy "Users can create their own cart items"
on public.cart_items
for insert
with check (auth.uid() = user_id);

drop policy if exists "Users can update their own cart items" on public.cart_items;
create policy "Users can update their own cart items"
on public.cart_items
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own cart items" on public.cart_items;
create policy "Users can delete their own cart items"
on public.cart_items
for delete
using (auth.uid() = user_id);
