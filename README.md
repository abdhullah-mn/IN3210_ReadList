# ReadList

ReadList is an offline-first book discovery application created for **IN3210 Mobile Applications Development — Assignment 2**.

- Student index: `234001R`
- Application: ReadList
- Domain: Books and Reading
- Mandatory twist: Offline-first

## Features

- Validated DummyJSON login and honest simulated registration
- Secure session storage and restoration with React Native Keychain
- Separate anonymous and authenticated navigation flows
- A fixed 20-book fiction discovery feed from Open Library
- Work details fetched by a typed book ID
- Per-user favourites synchronized across Discover, Details, and Favourites
- Persisted favourites, last useful catalogue, and previously opened details
- Offline banner, cache-first fallbacks, and automatic refresh after reconnection
- Profile tab with real DummyJSON user data, avatar fallback, favourite count, and sign out
- Persistent Light, Dark, and System appearance preferences
- Premium editorial styling with semantic theme tokens and Feather icons
- Responsive two-column phone and three-column tablet book grids
- Loading, error, retry, empty, missing-cover, and offline-summary states

## Technology

- React Native CLI 0.89, React 19, and TypeScript 6
- React Navigation 7 with native stacks and bottom tabs
- Redux Toolkit, RTK Query, and React Redux
- React Hook Form and Zod
- React Native Keychain, AsyncStorage, and NetInfo
- React Native Safe Area Context and Feather icons
- Jest and React Native Testing Library

## Getting started

### Prerequisites

- Node.js 22.11 or newer and npm
- Android Studio with Android SDK Platform 37 and Build Tools 37.0.0
- An Android emulator or API 24+ device
- A compatible JDK. JDK 17 is React Native's conservative recommendation; use the JDK already validated for this repository's Android build.
- `ANDROID_HOME` pointing to the Android SDK, with `platform-tools` and `emulator` on `PATH`

iOS requires macOS and Xcode and cannot be built on Windows. The checked-in iOS project uses CocoaPods. It has not been validated in this Windows environment and is outside the assessed Android-only submission target.

### Install and run

```sh
npm install
npm start
```

In a second terminal:

```sh
npm run android
```

For an optional iOS build on a configured macOS environment:

```sh
bundle install
cd ios
bundle exec pod install
cd ..
npm run ios
```

Native packages require a complete native rebuild; Fast Refresh is not sufficient after native dependency installation.

### Android compatibility note

React Native 0.89 uses Kotlin 2.3.21. AsyncStorage 3.1.1's bundled Kotlin-to-KSP lookup predates KSP2's independent version numbering, so `android/gradle.properties` scopes `AsyncStorage_kspVersion=2.3.15` to that library. This keeps the Room compiler compatible without downgrading the project's Kotlin plugin. Remove the override only after a future AsyncStorage release supplies a compatible mapping and a native build has been revalidated.

## Demo authentication

Use the seeded DummyJSON account:

```text
Username: emilys
Password: emilyspass
```

The Login screen includes a **Use demo account** action that fills these credentials.

Registration calls DummyJSON's simulated `POST /users/add` endpoint. DummyJSON does not persist added users, so ReadList clearly explains that registration is a demonstration. A newly registered username cannot subsequently authenticate.

## Architecture

The project uses a small feature-based structure:

```text
src/
├── app/              # Store, typed hooks, providers, and bootstrap
├── components/       # Reusable themed and accessible UI components
├── features/
│   ├── auth/         # API, validation, secure session, and screens
│   ├── books/        # Open Library API, normalization, cache, and screens
│   ├── connectivity/ # NetInfo state and reconnect behaviour
│   ├── favourites/   # Per-user state, storage, and screen
│   └── profile/      # Account details, appearance, and sign out
├── navigation/       # Typed native stacks and bottom tabs
└── theme/            # Semantic palettes, context, and preference storage
```

RTK Query owns current network data. Small Redux slices own authentication status, connectivity, favourites, and explicit offline snapshots. The app intentionally avoids repository layers, dependency injection, and `redux-persist` to keep the assignment architecture easy to follow.

Navigation sends only `{bookId: string}` to Book Details. That screen performs its own work request and falls back to cached details or summary data when offline.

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

Responses are normalized before reaching the UI. Optional authors, covers, dates, descriptions, and subjects are handled safely, and invalid work IDs are discarded.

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
@readlist/v1/theme:preference
```

The appearance preference is device-wide and remains after logout. Favourites remain isolated by authenticated user.

At startup, ReadList restores connectivity, the secure session, cached books, and the authenticated user's favourites before showing the main navigation. A valid expired session is refreshed online. If it expires offline, cached reading data remains available and authentication refresh is retried after reconnection.

The last useful non-empty list and up to 50 recently opened details are cached. Favourite snapshots contain enough metadata to remain useful without a connection. Offline favourite changes persist and stay synchronized across all book screens.

Cover and avatar image binaries are not stored in AsyncStorage. They may remain visible through the operating system image cache; otherwise ReadList shows a themed local fallback.

Malformed or incompatible stored JSON is treated as empty data rather than crashing. Logout removes the secure session and in-memory user state while retaining the user's stored favourites and the device appearance preference.

## Themes, safe areas, and accessibility

ReadList defaults to **System** appearance. Profile offers accessible Light, Dark, and System radio controls, and changes apply immediately to screen surfaces, navigation, tabs, shared components, and status-bar icon contrast.

`SafeAreaProvider` is configured at the application root. Authenticated tab screens consume the Android top inset through the shared `TabScreen`; while offline, the global banner owns that inset so it is not applied twice. Native-stack screens continue to use their native header safe-area handling.

Primary controls use a minimum 48dp target, explicit accessibility roles and labels, readable contrast, and non-colour selected states.

## Validation

Run all deterministic checks with:

```sh
npm run lint
npm run typecheck
npm run test:ci
```

The automated suite covers:

- login and registration validation
- accessible password visibility controls
- Open Library response normalization and invalid records
- favourite add/remove and user-specific storage
- valid and corrupt secure-session restoration
- cached Home and Details behaviour while offline
- exactly-once book invalidation after reconnection
- theme preference validation, persistence, and System resolution
- avatar image failure fallback
- Profile metadata, favourite count, selected appearance state, and secure sign out

Native modules and network boundaries are mocked; tests do not depend on live APIs. The current suite contains 25 passing tests across 11 suites. An Android debug APK builds with the New Architecture and Hermes enabled.

## Known boundaries

- Home is a fixed 20-item fiction feed; user search, filtering, and pagination are outside the assignment scope.
- Registration is simulated because DummyJSON does not persist users.
- Offline support covers normalized metadata, details, and favourites, but not guaranteed cover/avatar image binaries.
- There is no backend synchronization, deep linking, analytics, or background synchronization.
- Android is the assessed and locally supported target. The CocoaPods-based iOS project remains unverified and must be smoke-tested on macOS/Xcode before claiming iOS release readiness.

See [AI_USAGE.md](AI_USAGE.md) for the development-assistance declaration.
