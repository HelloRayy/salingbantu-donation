import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const serverKey = Deno.env.get('MIDTRANS_SERVER_KEY')
    if (!serverKey) {
      return new Response(JSON.stringify({ error: 'MIDTRANS_SERVER_KEY belum di-set' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const isProd = Deno.env.get('MIDTRANS_IS_PRODUCTION') === 'true'
    const baseUrl = isProd
      ? 'https://api.midtrans.com/v2'
      : 'https://api.sandbox.midtrans.com/v2'

    const { orderId, amount, donorName } = await req.json()
    const auth = btoa(`${serverKey}:`)

    const midtransRes = await fetch(`${baseUrl}/charge`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({
        payment_type: 'qris',
        transaction_details: { order_id: orderId, gross_amount: amount },
        customer_details: { first_name: donorName || 'Anonymous' },
      }),
    })

    const data = await midtransRes.json()
    const qrAction = data.actions?.find((a: { name: string }) => a.name === 'generate-qr-code')
    const status = data.transaction_status || 'pending'

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (supabaseUrl && serviceKey) {
      const supabase = createClient(supabaseUrl, serviceKey)
      await supabase.from('donations').upsert(
        {
          order_id: orderId,
          amount,
          donor_name: donorName || 'Anonymous',
          status,
          qr_url: qrAction?.url || '',
        },
        { onConflict: 'order_id' },
      )
    }

    return new Response(
      JSON.stringify({
        orderId,
        qrUrl: qrAction?.url || '',
        amount,
        status,
        isSandboxMock: false,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    )
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
