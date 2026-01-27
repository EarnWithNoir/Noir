# Contributing to Noir

Thank you for your interest in contributing to Noir! This document provides guidelines and instructions for contributing.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for everyone.

## Getting Started

### Prerequisites

- Node.js 20 or higher
- npm 9 or higher

### Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/EarnWithNoir/Noir.git
   cd Noir
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd server && npm install && cd ..
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Build the extension**
   ```bash
   npm run build:extension
   ```

### Running Tests

```bash
# Run server tests
cd server && npm test

# Run tests with coverage
cd server && npm run test:coverage
```

## How to Contribute

### Reporting Bugs

1. Check existing issues to avoid duplicates
2. Use the bug report template
3. Include steps to reproduce, expected behavior, and actual behavior
4. Add browser/OS information if relevant

### Suggesting Features

1. Check existing issues and discussions
2. Describe the feature and its use case
3. Explain why it would benefit users

### Submitting Pull Requests

1. **Fork the repository** and create your branch from `main`
2. **Make your changes** with clear, focused commits
3. **Add tests** for new functionality
4. **Update documentation** if needed
5. **Run linting and tests** before submitting:
   ```bash
   npm run lint
   npm run typecheck
   cd server && npm test
   ```
6. **Submit a pull request** with a clear description

### Commit Message Guidelines

We follow conventional commit messages:

- `feat:` New features
- `fix:` Bug fixes
- `docs:` Documentation changes
- `test:` Adding or updating tests
- `refactor:` Code refactoring
- `chore:` Maintenance tasks

Example:
```
feat: Add wallet connection validation

- Validate wallet address format before connecting
- Show error message for invalid addresses
```

## Project Structure

```
Noir/
├── src/                    # Frontend React application
│   ├── components/         # Reusable UI components
│   ├── pages/              # Page components
│   ├── extension/          # Browser extension code
│   └── utils/              # Utility functions
├── server/                 # Backend API server
│   └── src/
│       ├── routes/         # API endpoints
│       ├── services/       # Business logic
│       └── db/             # Database layer
├── public/                 # Static assets
└── .github/workflows/      # CI/CD configuration
```

## Questions?

If you have questions, feel free to open a discussion or reach out to the maintainers.
