const PLAYER_NAME_KEY = 'ruleta-player-name'

export function usePlayerName(): {
  getPlayerName: () => string | null
  setPlayerName: (name: string) => void
} {
  const getPlayerName = (): string | null => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem(PLAYER_NAME_KEY)
  }

  const setPlayerName = (name: string): void => {
    if (typeof window === 'undefined') return
    localStorage.setItem(PLAYER_NAME_KEY, name.trim())
  }

  return { getPlayerName, setPlayerName }
}
