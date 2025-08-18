# ColliCasa WhatsApp Bot

## Description

The ColliCasa WhatsApp Bot is an application designed to manage access control and notifications for a property. It uses whatsapp-web.js and Node.js to interact with users via WhatsApp, enabling gate control, fetching images from the video doorbell, reminders, and utility notifications.

## Features

- Gate Control: Open pedestrian and visitor gates via WhatsApp commands.
- Video Doorbell: Fetch snapshots from the video doorbell to verify visitors.
- Reminders: Send reminders for important events.
- Notifications: Notify users about utility bills and washer cycle completion.
- User Management: Admins can manage users, generate QR codes for registration, and obtain system reports.

## Project Structure

```
collicasa-whatsapp-bot
├── src
│   ├── index.ts
│   ├── bot.ts
│   ├── commands
│   │   ├── menu.ts
│   │   ├── porton.ts
│   │   ├── videoportero.ts
│   │   ├── reminders.ts
│   │   ├── notifications.ts
│   │   └── admin.ts
│   ├── modules
│   │   ├── porton
│   │   │   ├── index.ts
│   │   │   ├── peatonal.ts
│   │   │   └── visitas.ts
│   │   ├── videoportero
│   │   │   ├── index.ts
│   │   │   ├── capturePeatonal.ts
│   │   │   └── captureVisitas.ts
│   │   ├── camera
│   │   │   └── homeCam.ts
│   │   ├── reminders
│   │   │   └── scheduler.ts
│   │   ├── notifications
│   │   │   └── index.ts
│   │   ├── receipts
│   │   │   └── index.ts
│   │   └── washer
│   │       └── cycleEnd.ts
│   ├── services
│   │   ├── qrcode.ts
│   │   ├── auth.ts
│   │   ├── users.ts
│   │   └── reports.ts
│   ├── storage
│   │   └── sessionStore.ts
│   ├── middlewares
│   │   └── adminCheck.ts
│   ├── db
│   │   ├── index.ts
│   │   └── models
│   │       ├── user.ts
│   │       └── conversationStatus.ts
│   ├── config
│   │   └── index.ts
│   ├── types
│   │   └── index.ts
│   └── utils
│       └── helpers.ts
├── scripts
│   └── start.sh
├── .env
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

## Installation

1. Clone the repository:
   ```
   git clone <REPOSITORY_URL>
   cd collicasa-whatsapp-bot
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Set your environment variables in the `.env` file (see `.env.example`).

4. Start the bot:
   ```
   npm run start
   ```

## Usage

Once running, users interact with the bot on WhatsApp using the available commands to control the gate, receive notifications, and manage reminders.

## License

This project is licensed under the MIT License.