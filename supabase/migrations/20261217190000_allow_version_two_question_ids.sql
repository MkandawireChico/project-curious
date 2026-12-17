create or replace function public.save_curious_answer(
  p_response_id uuid,
  p_draft_token uuid,
  p_question_id text,
  p_answer text
)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  changed integer;
begin
  if p_question_id !~ '^(warmup_[1-4]|q(0[1-9]|1[0-5])|v2_q(0[1-9]|1[01]))$'
     or length(trim(p_answer)) = 0 then
    return false;
  end if;

  update public.curious_responses
  set answers = coalesce(answers, '{}'::jsonb) || jsonb_build_object(p_question_id, p_answer)
  where id = p_response_id and draft_token = p_draft_token;

  get diagnostics changed = row_count;
  return changed = 1;
end;
$function$;
