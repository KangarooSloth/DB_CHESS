# Chess Application – Development Roadmap

## Diako

### UI/UX Improvements

- [ ] Improve the overall appearance of the application.
- [ ] Replace existing chess pieces with higher-quality assets.
- [ ] Improve chessboard styling and layout.
- [ ] Implement tab-based navigation.

### Navigation

- [ ] Play
- [ ] Analysis
- [ ] Game History
- [ ] Coach
- [ ] Profile

### Personalised Chess Coach

- [ ] Analyse the user's recent games using Stockfish.
- [ ] Identify mistakes, inaccuracies and blunders.
- [ ] Identify recurring weaknesses across multiple games.
- [ ] Explain previous mistakes and recommend better moves.
- [ ] Generate personalised exercises based on past mistakes.
- [ ] Track the user's improvement over time.
- [ ] Integrate the coaching system into the Coach tab.

---

## Boran

### Authentication

- [ ] Implement user registration and login.
- [ ] Implement authentication and session management.
- [ ] Associate saved games with user accounts.
- [ ] Implement logout functionality.

### Deployment

- [ ] Configure Vercel for online deployment.
- [ ] Configure environment variables.
- [ ] Set up the database for user accounts and game history.
- [ ] Ensure the application is accessible online.

---

## Shared Responsibilities

- [ ] Agree on frontend and backend architecture.
- [ ] Define API endpoints and data structures.
- [ ] Integrate authentication with the application.
- [ ] Integrate game history with the coaching system.
- [ ] Test and resolve bugs before deployment.

---

## Technology Stack

| Component      | Technology        |
| -------------- | ----------------- |
| Frontend       | React + Vite      |
| Backend        | FastAPI + Uvicorn |
| Chess Engine   | Stockfish         |
| Database       | TBD               |
| Authentication | TBD               |
| Deployment     | Vercel            |
