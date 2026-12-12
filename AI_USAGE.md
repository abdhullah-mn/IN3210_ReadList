# AI Usage Declaration

## Student and project

- Student index: `234001R`
- Application: ReadList
- Module: IN3210 Mobile Applications Development
- Assignment: Assignment 2

## How AI was used

AI assistance was used as a development aid for:

- inspecting the React Native starter and development environment
- planning the feature-based architecture and offline-first data flow
- identifying library compatibility and native configuration concerns
- drafting TypeScript, React Native, Redux Toolkit, RTK Query, navigation, form-validation, persistence, and connectivity code
- drafting automated tests and native-module mocks
- developing the semantic Light, Dark, and System theme architecture
- refining the editorial UI, responsive book grids, profile experience, safe areas, and accessibility states
- reviewing edge cases such as malformed storage, missing API fields, expired offline sessions, duplicate reconnect events, and per-user favourites
- preparing the project documentation

## Human review responsibility

AI-generated suggestions are not treated as automatically correct. The student is responsible for understanding, reviewing, adapting, and being able to explain all submitted work. In particular, API contracts, offline behaviour, secure-storage decisions, navigation types, and native integration should be checked against the assignment requirements and demonstrated on the target device.

## Validation performed

The generated work was checked with the repository's deterministic commands:

```sh
npm run lint
npm run typecheck
npm run test:ci
```

An Android debug build was completed successfully after validating native autolinking and the scoped AsyncStorage/KSP compatibility setting. Android is the submission target. The checked-in iOS project uses CocoaPods, but iOS validation cannot be performed in the current Windows environment and would require macOS with Xcode.

Tests use mocks for Keychain, AsyncStorage, NetInfo, icons, and API boundaries. They do not claim that live third-party services or every device-specific behaviour have been verified.

The final redesign was additionally checked for persisted appearance behaviour, avatar and cover fallbacks, password visibility controls, Profile sign out, Android safe-area ownership, offline catalogue rendering, and responsive layouts. Visual choices were reviewed against the assignment's usability and accessibility requirements rather than accepted without inspection.

## Limitations and disclosure

- DummyJSON registration is simulated and does not create a persistent login-capable user.
- Open Library and DummyJSON are external services whose availability and response data can change.
- AI assistance does not replace manual accessibility, offline/online transition, process-restart, emulator/device, and platform acceptance testing.
- No credentials, private tokens, or personal information were supplied to the AI for this project.
