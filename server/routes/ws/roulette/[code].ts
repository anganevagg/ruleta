import type { Peer } from 'crossws'

const rooms = new Map<string, Set<Peer>>()

function getRoom(code: string): Set<Peer> {
  if (!rooms.has(code)) {
    rooms.set(code, new Set())
  }
  return rooms.get(code)!
}

function broadcast(code: string, message: object, sender?: Peer) {
  const room = getRoom(code)
  const text = JSON.stringify(message)
  for (const peer of room) {
    if (peer !== sender) {
      peer.send(text)
    }
  }
}

export default defineWebSocketHandler({
  async open(peer) {
    const code = peer.url.searchParams.get('code') || ''
    if (!code) {
      peer.close(1008, 'Code required')
      return
    }
    peer.ctx.code = code
    getRoom(code).add(peer)
    peer.send(JSON.stringify({ type: 'connected', code }))
  },

  async message(peer, message) {
    const code = peer.ctx.code as string
    try {
      const data = JSON.parse(message.text())
      if (data.type) {
        broadcast(code, data, peer)
      }
    } catch {
      // ignore invalid messages
    }
  },

  async close(peer) {
    const code = peer.ctx.code as string
    getRoom(code).delete(peer)
    if (getRoom(code).size === 0) {
      rooms.delete(code)
    }
  }
})
