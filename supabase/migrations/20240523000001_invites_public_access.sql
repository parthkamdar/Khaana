
-- Check existing policies
SELECT * FROM pg_policies WHERE tablename = 'invites';

-- If "invites_public_token" policy doesn't exist, create it:
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM pg_policies 
        WHERE tablename = 'invites' 
        AND policyname = 'invites_public_token'
    ) THEN
        CREATE POLICY "invites_public_token" ON invites FOR SELECT
          USING (used_at IS NULL AND expires_at > NOW());
    END IF;
END
$$;
