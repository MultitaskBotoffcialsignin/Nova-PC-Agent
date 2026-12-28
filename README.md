# Nova PC Agent

**Your PC. Your AI. Your Control.**

Nova PC Agent is an AI-powered Windows assistant project designed to carry out useful computer tasks from natural-language instructions, while keeping the user in control.

## Planned Features

- Launch Windows applications
- Help navigate websites and search the web
- Find files and create folders
- Assist with building websites and software projects
- Connect to an AI command interface
- Provide a web-based control panel
- Record activity and command logs

## Independent Safety Watchdog

Safety is a core part of the project design. The planned watchdog is intended to operate separately from the AI command system and help protect the user's computer.

Planned safeguards include:

- Block actions that violate configured safety rules
- Disconnect the AI control session when a violation is detected
- Keep a user-controlled emergency disconnect
- Require confirmation for sensitive actions, such as deleting files or installing software
- Avoid unrestricted execution of arbitrary shell commands

## Project Components

- **Windows Local Agent** — receives approved tasks and performs local actions
- **AI Command System** — interprets natural-language requests
- **Web Control Panel** — provides a way to send commands and view status
- **Safety Watchdog** — independently monitors and can revoke AI control
- **Integration Layer** — planned connection to external assistants and plugins

## Requirements

Planned initial platform:

- Windows PC
- Node.js
- Internet connection for online AI and web features

## Project Status

🚧 **In development.** Features listed above are planned and may not be implemented yet.

## Vision

Build a helpful PC assistant that can automate everyday tasks without giving up the user's control or safety.

---

**Nova PC Agent — Your PC. Your AI. Your Control.**
