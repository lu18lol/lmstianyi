-- Fix recursion in profiles RLS by removing self-referential admin read policy
-- Problematic policy name: "Admins can read all profiles"
drop policy if exists "Admins can read all profiles" on public.profiles;

-- Keep "Users can read own profile" policy only
-- Optionally, you can add an admin-only function based policy that avoids self-reference,
-- but for now, own-profile read is sufficient for our app flows.

