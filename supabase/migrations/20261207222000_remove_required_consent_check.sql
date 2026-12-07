-- The questionnaire no longer collects a privacy-notice checkbox.
-- Keep the legacy column for compatibility, but do not require consent_given = true.
alter table public.curious_responses drop constraint if exists curious_responses_consent_given_check;
