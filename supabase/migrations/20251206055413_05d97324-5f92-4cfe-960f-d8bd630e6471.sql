-- Add UPDATE policy for referral_codes
CREATE POLICY "Users can update own referral codes" 
ON public.referral_codes 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Add DELETE policy for referral_codes
CREATE POLICY "Users can delete own referral codes" 
ON public.referral_codes 
FOR DELETE 
USING (auth.uid() = user_id);