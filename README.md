# Noir Data Extension

A privacy-focused browser extension that puts users in control of their personal data while enabling transparent, consent-based monetization.

## Overview

Noir allows users to selectively share anonymized browsing data with advertisers and earn rewards in return. Users maintain full control over what data categories they share, with real-time toggles and transparent reward tracking.

## Features

- **Selective Data Sharing**: Toggle individual data categories (browsing, shopping, location, usage)
- **Wallet Integration**: Connect your wallet to receive rewards
- **Privacy First**: All data shared is anonymized and aggregated
- **Transparent Rewards**: Real-time estimation of weekly earnings
- **Clean Interface**: Simple, intuitive dashboard

## Installation

### Prerequisites

- Node.js 16.x or higher
- npm or yarn

### Setup

1. Clone the repository:

```bash
git clone https://github.com/yourusername/noir-extension.git
cd noir-extension
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Build for production:

```bash
npm run build
```

## Usage

### First Time Setup

1. Launch the extension
2. Enter your wallet address
3. Configure your data sharing preferences
4. Start earning rewards

### Managing Preferences

- Access Settings via the gear icon
- Toggle data categories on/off
- Update your wallet address
- Reset preferences to defaults

### Understanding Rewards

Rewards are calculated based on:

- Number of active data categories
- Base reward rate ($12.80/week maximum)
- Actual usage and data quality

## Project Structure

```
noir/
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Header.tsx
│   │   │   ├── CategoryItem.tsx
│   │   │   └── ToggleSwitch.tsx
│   │   └── SplashScreen.tsx
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Onboarding.tsx
│   │   └── Settings.tsx
│   ├── styles/
│   ├── utils/
│   │   ├── analytics.ts
│   │   └── errorLogger.ts
│   └── App.tsx
├── public/
└── package.json
```

## Privacy & Data Handling

Noir is built with privacy as a core principle:

- **No Personal Identifiers**: We never collect names, emails, or IP addresses
- **Aggregated Data Only**: All shared data is anonymized and aggregated
- **User Consent**: Every data category requires explicit opt-in
- **Transparent Controls**: Users can disable sharing at any time
- **Local Storage**: Preferences stored locally on your device

See [PRIVACY.md](PRIVACY.md) for complete details.

## Contributing

We welcome contributions!

### Quick Start for Contributors

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests: `npm test`
5. Commit with clear messages (`git commit -m 'Add amazing feature'`)
6. Push to your branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## Development

### Code Style

- Use TypeScript for all new code
- Follow existing naming conventions
- Add comments for complex logic
- Keep components focused and reusable

### Testing

```bash
npm test
```

## Versioning

We use [Semantic Versioning](https://semver.org/). See [CHANGELOG.md](CHANGELOG.md) for release history.

## License

This project is licensed under the MIT License - see [LICENSE](LICENSE.pdf) for details.

## Support

- Issues: [GitHub Issues](https://github.com/yourusername/noir-extension/issues)
- Discussions: [GitHub Discussions](https://github.com/yourusername/noir-extension/discussions)

## Acknowledgments

Built with React, TypeScript, and modern web technologies.

---

**Note**: This extension is in active development. Features and APIs may change.
