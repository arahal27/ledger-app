const PLAID_CLIENT_ID = import.meta.env.VITE_PLAID_CLIENT_ID
const PLAID_SECRET = import.meta.env.VITE_PLAID_SECRET
const PLAID_ENV = import.meta.env.VITE_PLAID_ENV || 'sandbox'
const PLAID_BASE_URL = 'https://' + PLAID_ENV + '.plaid.com'

export async function createLinkToken(userId) {
  const response = await fetch(PLAID_BASE_URL + '/link/token/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: PLAID_CLIENT_ID,
      secret: PLAID_SECRET,
      user: { client_user_id: userId },
      client_name: 'Ledger App',
      products: ['transactions'],
      country_codes: ['US'],
      language: 'en'
    })
  })
  const data = await response.json()
  return data.link_token
}

export async function exchangePublicToken(publicToken) {
  const response = await fetch(PLAID_BASE_URL + '/item/public_token/exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: PLAID_CLIENT_ID,
      secret: PLAID_SECRET,
      public_token: publicToken
    })
  })
  const data = await response.json()
  return data
}

export async function getTransactions(accessToken) {
  const today = new Date().toISOString().slice(0, 10)
  const startDate = new Date(new Date().setMonth(new Date().getMonth() - 3)).toISOString().slice(0, 10)
  const response = await fetch(PLAID_BASE_URL + '/transactions/get', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: PLAID_CLIENT_ID,
      secret: PLAID_SECRET,
      access_token: accessToken,
      start_date: startDate,
      end_date: today
    })
  })
  const data = await response.json()
  return data.transactions || []
}