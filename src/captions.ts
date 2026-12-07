export function buildCaptions(herName: string, fromName: string, message: string) {
  const name = herName.trim() || 'you'
  const from = fromName.trim() || 'me'
  const note = message.trim()

  return [
    `For ${name}`,
    'A little film made of our moments',
    'The way the world softens when you smile',
    'Every ordinary day feels brighter with you',
    'Here is to your laugh, your light, your heart',
    note || `Happy birthday, ${name}`,
    `With all my love — ${from}`,
  ]
}

export const DEFAULT_MESSAGE =
  'Happy birthday to the person who makes every day feel like a love story. Thank you for being you.'
