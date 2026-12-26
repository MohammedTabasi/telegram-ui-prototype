# Telegram UI Prototype

A React Native recreation of 20 Telegram screens, built for a university course project. The visual reference is **Telegram for Android in its 2026 design**: a floating bottom menu, stories and a search field that fold away while the chat list scrolls, chat folders, rounded cards and a black dark theme.

This is a user interface prototype. All people, chats, groups, channels and phone numbers are fictional, all data is local, and nothing connects to Telegram.

![All 20 screens](docs/screenshots/overview.jpg)

## Demo sign-in

| Step | What to enter |
| --- | --- |
| Phone number | Tap **Use a sample number**, or type any 7 digits or more |
| Verification code | **12345** |

## Setup

You need [Node.js](https://nodejs.org) (LTS) and one of these:

- an Android phone with **Expo Go** from Google Play, on the same Wi-Fi as the computer
- an Android emulator from Android Studio

```bash
npm ci
npx expo start
```

Then scan the QR code with Expo Go, or press `a` to open the running emulator.

If the phone cannot reach the computer, run `npx expo start --tunnel`.

## Screens

| No. | Screen | File in `src/screens` |
| --- | --- | --- |
| 1 | Welcome | `01-WelcomeScreen.tsx` |
| 2 | Phone Number | `02-PhoneNumberScreen.tsx` |
| 3 | Verification Code | `03-VerificationCodeScreen.tsx` |
| 4 | Chat List | `04-ChatListScreen.tsx` |
| 5 | Global Search | `05-GlobalSearchScreen.tsx` |
| 6 | Contacts | `06-ContactsScreen.tsx` |
| 7 | New Message | `07-NewMessageScreen.tsx` |
| 8 | Private Chat | `08-PrivateChatScreen.tsx` |
| 9 | Contact Profile | `09-ContactProfileScreen.tsx` |
| 10 | Shared Media | `10-SharedMediaScreen.tsx` |
| 11 | Media Viewer | `11-MediaViewerScreen.tsx` |
| 12 | Group Chat | `12-GroupChatScreen.tsx` |
| 13 | Group Information | `13-GroupInfoScreen.tsx` |
| 14 | New Group: Select Members | `14-SelectMembersScreen.tsx` |
| 15 | New Group: Group Details | `15-GroupDetailsScreen.tsx` |
| 16 | Channel Feed | `16-ChannelFeedScreen.tsx` |
| 17 | Channel Information | `17-ChannelInfoScreen.tsx` |
| 18 | New Channel | `18-NewChannelScreen.tsx` |
| 19 | Settings | `19-SettingsScreen.tsx` |
| 20 | Chat Appearance | `20-ChatAppearanceScreen.tsx` |

Screens 4, 6 and 19 are the Chats, Contacts and Settings tabs of `MainScreen.tsx`. Three screens are additions to the 20 required ones: the fourth tab, `MyProfileScreen.tsx`, the QR code page, `QrCodeScreen.tsx`, and the story viewer, `StoryScreen.tsx`.

## Details taken from the new design

- **Frosted glass:** the folder bar, the bottom menu, the chat header and the message field blur what is behind them. This needs Android 12 or newer. Older versions show a nearly solid color.
- **Chat list header:** pull down at the top to open the stories. The small avatar next to the title travels into its place in the row. Scroll up and the stories, then the search field, fold away, and search becomes an icon.
- **Tabs:** pages slide sideways, by tap or by swipe, and each page keeps its scroll position. The colors of the menu change together with the finger.
- **Contacts:** sorted by name. The sort icon switches to last seen time.
- **Settings and Profile:** the avatar and the name fold into the header while the page scrolls.
- **Three-dot menu:** grows out of its button.
- **Folders:** All, University, Personal, Groups and Channels filter the list. Tap a folder or swipe the list. A swipe after the last folder opens Contacts.
- **Stories:** the ring has one arc per part, green while the part is new and gray after it was seen. The story grows out of the ring. Tap the right or left side for the next or previous part, hold to pause, swipe down to close. The short loading blur is only for the look, because the photos are local.
- **Theme change:** the new theme spreads from the button that was tapped. `ThemeTransition.tsx` takes a picture of the screen and animates a circle over it. If the picture cannot be taken, the theme changes at once.
- Controls outside the scope of the project answer with "Not part of this prototype".

## How the code is organized

```
App.tsx              Providers and navigation theme
src/navigation       The stack navigator and the params of each route
src/screens          One file per required screen, plus MainScreen (tabs), MyProfile, QrCode and Story
src/components       Reusable pieces: MessageBubble, Avatar, AppHeader, Glass, ...
src/state            AppContext: one reducer for chats, messages, seen stories and appearance
src/theme            Light and dark themes, accent colors, theme animation
src/data             Fictional contacts, chats, folders, stories, media and countries
src/utils            Date and number formats, swiping between pages, keyboard state
assets               Logos and sample stock photos
```

- **Navigation** passes only an id, such as `chatId`. Each screen looks up the chat in `AppContext`, so the profile, shared media and information screens always match the open conversation.
- **MessageBubble** is used by the private chat, the group chat and the Chat Appearance preview. One theme or text-size change updates all of them.
- **Glass** needs two layers: `GlassScene` takes the page that gets blurred as `content`, and the glass pieces as children.
- **Swiping:** `slider.ts` holds one animated position for a row of pages. Pages, pills and colors all read it, so they stay in step with the finger.
- **System bars:** `SystemBars.tsx` sets the icon color of the Android bars and the window color. Do not add a `<StatusBar>` component: in Expo Go on Android 11 to 14 it stops the app from drawing behind the buttons.
- State is kept in memory. Reloading the app restores the sample data.

Attachments, voice messages and calls are outside the scope of the project. The transparent area behind the Android navigation buttons is set in `app.json`. Expo Go can still show a half-transparent strip there; a real build should not.

## Design file and photos

- Figma: [Telegram UI Prototype – 20 Screens](https://www.figma.com/design/2QvYKxl8IFXrKg13E5Iu7g)
- Photos and logos: [docs/PHOTO_CREDITS.md](docs/PHOTO_CREDITS.md)

## Use of AI

The prototype was developed with Claude. See [docs/AI_LOG.md](docs/AI_LOG.md) for the prompts, the output and the revisions.
