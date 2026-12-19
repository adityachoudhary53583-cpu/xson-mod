# XSON MOD

Premium Control Panel

## Features
- User access-key login
- Admin login
- User management
- Access key generation
- Access key expiry
- User enable/disable
- ESP, Combat, Tools and Skin configuration display
- Server region configuration

## Requirements
- Node.js
- npm
- Visual Studio Code

## Installation

Open terminal in the XSON-MOD folder and run:

```bash
npm install
```

## Configuration

Open `.env` and set your own secure values:

```env
PORT=3000
NODE_ENV=development
SESSION_SECRET=your_long_random_secret
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_strong_password
```

Never share or upload your `.env` file.

## Start Server

```bash
npm start
```

Open this address in your browser:

http://localhost:3000

## Important

XSON MOD is a web-based configuration and account management dashboard. Its game-related sections are informational UI controls and do not inject code into games or bypass anti-cheat systems.