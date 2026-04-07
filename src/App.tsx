import { useMemo, useState } from 'react'
import './App.css'

type Suit = 'clubs' | 'diamonds' | 'hearts' | 'spades'

interface Card {
  id: string
  suit: Suit
  rank: number
}

interface Round {
  dealer: Card[]
  player: Card[]
  board: Card[]
}

interface HandScore {
  category: number
  tiebreakers: number[]
  name: string
}

const SUITS: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
const STAGE_LABELS = ['Pre-Flop', 'Flop', 'Turn', 'River', 'Showdown'] as const
const STAGE_BOARD_COUNT = [0, 3, 4, 5, 5] as const

const SUIT_SYMBOL: Record<Suit, string> = {
  clubs: '♣',
  diamonds: '♦',
  hearts: '♥',
  spades: '♠',
}

function createDeck(): Card[] {
  const cards: Card[] = []

  for (const suit of SUITS) {
    for (const rank of RANKS) {
      cards.push({ id: `${rank}-${suit}`, suit, rank })
    }
  }

  return cards
}

function shuffle(cards: Card[]): Card[] {
  const deck = [...cards]

  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }

  return deck
}

function dealRound(): Round {
  const deck = shuffle(createDeck())

  return {
    dealer: [deck.pop()!, deck.pop()!],
    player: [deck.pop()!, deck.pop()!],
    board: [deck.pop()!, deck.pop()!, deck.pop()!, deck.pop()!, deck.pop()!],
  }
}

function rankLabel(rank: number): string {
  if (rank === 14) return 'A'
  if (rank === 13) return 'K'
  if (rank === 12) return 'Q'
  if (rank === 11) return 'J'
  return String(rank)
}

function getStraightHigh(ranks: number[]): number | null {
  const uniqueSorted = [...new Set(ranks)].sort((a, b) => a - b)
  const normalized = uniqueSorted.includes(14) ? [1, ...uniqueSorted] : uniqueSorted
  let best: number | null = null

  for (let i = 0; i <= normalized.length - 5; i += 1) {
    const window = normalized.slice(i, i + 5)
    if (window.every((value, index) => index === 0 || value === window[index - 1] + 1)) {
      best = window[4] === 1 ? 5 : window[4]
    }
  }

  return best
}

function evaluateFive(cards: Card[]): HandScore {
  const ranks = cards.map((card) => card.rank)
  const sortedRanks = [...ranks].sort((a, b) => b - a)
  const isFlush = cards.every((card) => card.suit === cards[0].suit)
  const straightHigh = getStraightHigh(ranks)

  const rankCounts = new Map<number, number>()
  for (const rank of ranks) {
    rankCounts.set(rank, (rankCounts.get(rank) ?? 0) + 1)
  }

  const byCountThenRank = [...rankCounts.entries()].sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1]
    return b[0] - a[0]
  })

  if (isFlush && straightHigh === 14) {
    return { category: 10, tiebreakers: [14], name: 'Royal Flush' }
  }

  if (isFlush && straightHigh !== null) {
    return { category: 9, tiebreakers: [straightHigh], name: 'Straight Flush' }
  }

  if (byCountThenRank[0][1] === 4) {
    return {
      category: 8,
      tiebreakers: [byCountThenRank[0][0], byCountThenRank[1][0]],
      name: 'Four of a Kind',
    }
  }

  if (byCountThenRank[0][1] === 3 && byCountThenRank[1][1] === 2) {
    return {
      category: 7,
      tiebreakers: [byCountThenRank[0][0], byCountThenRank[1][0]],
      name: 'Full House',
    }
  }

  if (isFlush) {
    return { category: 6, tiebreakers: sortedRanks, name: 'Flush' }
  }

  if (straightHigh !== null) {
    return { category: 5, tiebreakers: [straightHigh], name: 'Straight' }
  }

  if (byCountThenRank[0][1] === 3) {
    return {
      category: 4,
      tiebreakers: [
        byCountThenRank[0][0],
        ...byCountThenRank
          .slice(1)
          .map((item) => item[0])
          .sort((a, b) => b - a),
      ],
      name: 'Three of a Kind',
    }
  }

  if (byCountThenRank[0][1] === 2 && byCountThenRank[1][1] === 2) {
    const pairs = [byCountThenRank[0][0], byCountThenRank[1][0]].sort((a, b) => b - a)
    return {
      category: 3,
      tiebreakers: [pairs[0], pairs[1], byCountThenRank[2][0]],
      name: 'Two Pair',
    }
  }

  if (byCountThenRank[0][1] === 2) {
    return {
      category: 2,
      tiebreakers: [
        byCountThenRank[0][0],
        ...byCountThenRank
          .slice(1)
          .map((item) => item[0])
          .sort((a, b) => b - a),
      ],
      name: 'One Pair',
    }
  }

  return { category: 1, tiebreakers: sortedRanks, name: 'High Card' }
}

function compareScores(a: HandScore, b: HandScore): number {
  if (a.category !== b.category) {
    return a.category > b.category ? 1 : -1
  }

  const maxLength = Math.max(a.tiebreakers.length, b.tiebreakers.length)
  for (let i = 0; i < maxLength; i += 1) {
    const aValue = a.tiebreakers[i] ?? 0
    const bValue = b.tiebreakers[i] ?? 0
    if (aValue !== bValue) {
      return aValue > bValue ? 1 : -1
    }
  }

  return 0
}

function evaluateSeven(cards: Card[]): HandScore {
  let best = evaluateFive(cards.slice(0, 5))

  for (let a = 0; a < cards.length - 4; a += 1) {
    for (let b = a + 1; b < cards.length - 3; b += 1) {
      for (let c = b + 1; c < cards.length - 2; c += 1) {
        for (let d = c + 1; d < cards.length - 1; d += 1) {
          for (let e = d + 1; e < cards.length; e += 1) {
            const score = evaluateFive([cards[a], cards[b], cards[c], cards[d], cards[e]])
            if (compareScores(score, best) > 0) {
              best = score
            }
          }
        }
      }
    }
  }

  return best
}

function CardView({ card, hidden = false }: { card?: Card; hidden?: boolean }) {
  if (!card && !hidden) {
    return <div className="card-slot" aria-hidden="true" />
  }

  if (hidden) {
    return <div className="card card-back" aria-label="Hidden card" />
  }

  const isRed = card!.suit === 'diamonds' || card!.suit === 'hearts'

  return (
    <article className={`card ${isRed ? 'red' : 'black'}`} aria-label={`${rankLabel(card!.rank)} of ${card!.suit}`}>
      <span className="card-corner top">{rankLabel(card!.rank)}</span>
      <span className="card-suit">{SUIT_SYMBOL[card!.suit]}</span>
      <span className="card-corner bottom">{rankLabel(card!.rank)}</span>
    </article>
  )
}

function App() {
  const [round, setRound] = useState<Round>(() => dealRound())
  const [stage, setStage] = useState(0)
  const [handCount, setHandCount] = useState(1)

  const isShowdown = stage === 4
  const visibleBoardCount = STAGE_BOARD_COUNT[stage]
  const visibleBoard = round.board.slice(0, visibleBoardCount)

  const showdown = useMemo(() => {
    const playerScore = evaluateSeven([...round.player, ...round.board])
    const dealerScore = evaluateSeven([...round.dealer, ...round.board])
    const winner = compareScores(playerScore, dealerScore)

    return {
      playerScore,
      dealerScore,
      winner,
    }
  }, [round])

  const statusText = isShowdown
    ? showdown.winner > 0
      ? `You win with ${showdown.playerScore.name}`
      : showdown.winner < 0
        ? `Dealer wins with ${showdown.dealerScore.name}`
        : `Split pot. Both have ${showdown.playerScore.name}`
    : `Stage: ${STAGE_LABELS[stage]} - reveal the next street.`

  function nextStreet() {
    setStage((current) => Math.min(current + 1, 4))
  }

  function newHand() {
    setRound(dealRound())
    setStage(0)
    setHandCount((count) => count + 1)
  }

  return (
    <main className="table-wrap">
      <section className="table" aria-label="Texas Holdem table">
        <header className="table-header">
          <h1>Texas Holdem Party Table</h1>
          <p>Hand {handCount} | {STAGE_LABELS[stage]}</p>
        </header>

        <section className="seat dealer" aria-label="Dealer cards">
          <h2>Dealer</h2>
          <div className="card-row">
            <CardView card={round.dealer[0]} hidden={!isShowdown} />
            <CardView card={round.dealer[1]} hidden={!isShowdown} />
          </div>
          <p className="hand-name">{isShowdown ? showdown.dealerScore.name : 'Hidden hand'}</p>
        </section>

        <section className="board" aria-label="Community cards">
          <h2>Community Cards</h2>
          <div className="card-row board-row">
            {round.board.map((card, index) => (
              <CardView key={card.id} card={index < visibleBoard.length ? card : undefined} />
            ))}
          </div>
        </section>

        <section className="seat player" aria-label="Player cards">
          <h2>You</h2>
          <div className="card-row">
            {round.player.map((card) => (
              <CardView key={card.id} card={card} />
            ))}
          </div>
          <p className="hand-name">{isShowdown ? showdown.playerScore.name : 'Waiting for showdown'}</p>
        </section>

        <footer className="controls">
          <p className="status" role="status">{statusText}</p>
          <div className="button-row">
            <button type="button" onClick={nextStreet} disabled={isShowdown}>
              {stage < 3 ? 'Next Street' : 'Reveal Winner'}
            </button>
            <button type="button" className="ghost" onClick={newHand}>
              New Hand
            </button>
          </div>
        </footer>
      </section>
    </main>
  )
}

export default App
