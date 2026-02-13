// deno-lint-ignore-file
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const date =
      url.searchParams.get('date') ||
      new Date().toISOString().split('T')[0];

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: scores, error } = await supabase
      .from('daily_scores')
      .select('display_name, time_ms, hints_used, created_at')
      .eq('date', date)
      .order('time_ms', { ascending: true })
      .limit(10);

    if (error) {
      return new Response(
        JSON.stringify({ error: 'Failed to fetch leaderboard' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    return new Response(
      JSON.stringify({
        date,
        scores: (scores || []).map(
          (s: { display_name: string; time_ms: number; hints_used: number }, i: number) => ({
            rank: i + 1,
            displayName: s.display_name,
            timeMs: s.time_ms,
            hintsUsed: s.hints_used,
          }),
        ),
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
