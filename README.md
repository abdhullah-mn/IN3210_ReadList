# ReadList

ReadList is an offline-first books and reading application created for **IN3210 Mobile Applications Development — Assignment 2**.

- Student index: `234001R`
- Application: ReadList
- Domain: Books and Reading
- Mandatory twist: Offline-first

## Features

- Validated login and simulated registration using DummyJSON
- Secure session storage and restoration with React Native Keychain
- Separate anonymous and authenticated navigation flows
- A 20-book fiction feed from Open Library
- Work details loaded from a typed book ID
- Per-user favourites available from Home and Details
- Persisted favourites, book list, and previously opened details
- Offline banner, cache-first fallbacks, and automatic refresh after reconnection
- Loading, error, retry, empty, and missing-data states
- Responsive one/two-column layouts and accessible touch targets

## Technology

- React Native CLI 0.89, React 19, and TypeScript 6
- React Navigation 7 with native stacks and bottom tabs
- Redux Toolkit, RTK Query, and React Redux
- React Hook Form and Zod
- React Native Keychain, AsyncStorage, and NetInfo
- Feather icons
- Jest and React Native Testing Library

## Getting started

### Prerequisites

- Node.js 22.11 or newer and npm
- Android Studio with Android SDK Platform 37 and Build Tools 37.0.0
- An Android emulator or API 24+ device
- A compatible JDK. JDK 17 is the conservative React Native recommendation; use the JDK configured for the Android build in this repository if it has been validated locally.
- `ANDROID_HOME` pointing to the Android SDK, with `platform-tools` and `emulator` available on `PATH`

iOS requires macOS and Xcode and cannot be built on Windows. The checked-in iOS project is configured for CocoaPods. It has not been validated in this Windows environment and is outside the assessed Android-only submission target.

### Install and run

```sh
npm install
npm start
```

In a second terminal:

```sh
npm run android
```

For an optional iOS build on a configured macOS environment, install the checked-in CocoaPods dependencies before running the app:

```sh
bundle install
cd ios
bundle exec pod install
cd ..
npm run ios
```

An iOS build has not been verified for this submission.

Native packages require a complete native rebuild; Fast Refresh alone is not sufficient after installation.

### Android compatibility note

React Native 0.89 uses Kotlin 2.3.21. AsyncStorage 3.1.1's bundled Kotlin-to-KSP lookup predates KSP2's independent version numbering, so `android/gradle.properties` scopes `AsyncStorage_kspVersion=2.3.15` to that library. This keeps the Room compiler compatible without downgrading the project's Kotlin plugin. Remove the override only after a future AsyncStorage release supplies a compatible mapping and a native build has been revalidated.

## Demo authentication

Use the seeded DummyJSON account:

```text
Username: emilys
Password: emilyspass
```

The Login screen includes a **Use demo account** action that fills these credentials.

Registration calls DummyJSON's simulated `POST /users/add` endpoint. DummyJSON does not persist newly added users, so the application clearly reports that registration is a demonstration and returns to Login. A newly registered username cannot subsequently authenticate.

## Architecture

The project uses a small feature-based structure:

```text
src/
├── app/             # Store, typed hooks, providers, and bootstrap
├── components/      # Reusable accessible UI components
├── features/
│   ├── auth/        # API, validation, secure session, and screens
│   ├── books/       # Open Library API, normalization, cache, and screens
│   ├── connectivity/# NetInfo state and reconnect behaviour
│   └── favourites/  # Per-user state, storage, and screen
├── navigation/      # Typed stacks and tabs
└── theme/           # Shared design tokens
```

RTK Query owns current network data. Small Redux slices own authentication status, connectivity, favourites, and explicit offline snapshots. The app avoids repository layers, dependency injection, and `redux-persist` to keep the assignment architecture easy to follow.

Navigation sends only `{bookId: string}` to the Details screen. Details performs its own work request and uses cached detail or summary data when offline.

## APIs

### DummyJSON

- `POST https://dummyjson.com/auth/login`
- `POST https://dummyjson.com/auth/refresh`
- `POST https://dummyjson.com/users/add`

Network requests use a 12-second timeout. Passwords and tokens are never stored in Redux or AsyncStorage.

### Open Library

- `GET https://openlibrary.org/search.json` for the fiction feed
- `GET https://openlibrary.org/works/{bookId}.json` for details
- `https://covers.openlibrary.org` for cover images

API responses are normalized before reaching the UI. Optional authors, covers, dates, descriptions, and subjects are handled safely, and invalid work IDs are discarded.

## Persistence and offline behaviour

The versioned Keychain service is:

```text
com.readlist.auth.v1
```

AsyncStorage uses these versioned keys:

```text
@readlist/v1/books:last-list
@readlist/v1/books:details
@readlist/v1/favourites:{userId}
```

At startup, the app restores connectivity, the secure session, cached books, and the authenticated user's favourites before showing the main navigation. A valid expired session is refreshed online. If it expires offline, cached reading data remains available and authentication refresh is retried after reconnection.

The last successful list and up to 50 recently opened details are cached. Favourite snapshots contain enough book metadata to remain useful without a network connection. Offline favourite changes persist immediately and synchronize across Home, Details, and Favourites.

Cover image binaries are not stored in AsyncStorage. A cover may remain visible through the operating system's image cache; otherwise the app shows a local-style placeholder state.

Malformed or incompatible stored JSON is treated as empty data rather than crashing. Logout removes the secure session and in-memory user state while retaining that user's stored favourites for a later login.

## Validation

Run all local quality checks with:

```sh
npm run lint
npm run typecheck
npm run test:ci
```

The automated suite covers:

- login and registration validation
- Open Library response normalization and invalid records
- favourite add/remove and user-specific hydration
- valid and corrupt secure-session restoration
- cached Home and Details behaviour while offline
- exactly-once book invalidation after reconnection
- an accessible shared UI interaction

Native modules and network boundaries are mocked; tests do not depend on live APIs. The current suite contains 18 passing tests across 8 suites. An Android debug APK also builds successfully with the New Architecture and Hermes enabled.

## Known boundaries

- Home is a fixed 20-item fiction feed; search, filtering, and pagination are outside the assignment scope.
- Registration is an honest simulated operation because DummyJSON does not persist users.
- Offline support covers normalized metadata, details, and favourites, but not guaranteed cover-image binaries.
- There is no backend synchronization, deep linking, analytics, or background synchronization.
- Dark mode is optional and is intentionally deferred until the mandatory behaviour has been manually accepted.
- Android is the assessed and locally supported target. The CocoaPods-based iOS project remains unverified and must be built and smoke-tested on macOS/Xcode before claiming iOS release readiness.

See [AI_USAGE.md](AI_USAGE.md) for the development-assistance declaration.
