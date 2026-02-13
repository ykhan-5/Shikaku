// deno-lint-ignore-file
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: leaders, error } = await supabase
      .from('points')
      .select('device_hash, display_name, total_points, last_updated')
      .order('total_points', { ascending: false })
      .limit(50);

    if (error) {
      return new Response(
        JSON.stringify({ error: 'Failed to fetch season leaderboard' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    return new Response(
      JSON.stringify({
        leaders: (leaders || []).map(
          (l: { display_name: string; total_points: number }, i: number) => ({
            rank: i + 1,
            displayName: l.display_name,
            totalPoints: l.total_points,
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
