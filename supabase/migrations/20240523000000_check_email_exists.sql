
-- Create function to check if email exists and has household
CREATE OR REPLACE FUNCTION check_email_exists(user_email TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM auth.users au
    JOIN users u ON au.id = u.id
    WHERE au.email = user_email
      AND u.household_id IS NOT NULL
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
