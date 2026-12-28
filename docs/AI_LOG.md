# AI log

Tool: Claude (Anthropic)

## 1. First version of the app

**Prompt** (the course brief was attached):

> هاد مشروع لمادة تطوير التطبيقات متعددة المنصات للأجهزة الذكية عندي في الجامعة بدنا نشوف شو بدو و تعال نشتغل عليه

In English: "This is a project for my cross-platform app development course. Let's see what it needs and work on it."

**Output:** the Expo project in this repository: 20 screens, shared components, local data and sample illustrations.

**Problems found when the output was run, and the fixes made by the AI:**

| Problem | Cause | Fix |
| --- | --- | --- |
| "Today" appeared under the first message of the day | An inverted `FlatList` reverses the direct children of each cell | Wrapped each item in one `View` (`Conversation.tsx`, `16-ChannelFeedScreen.tsx`) |
| The last word of a message moved to a new line too early | The invisible non-breaking spaces that reserve room for the time stuck to the last word | Added a zero-width space before them (`MessageBubble.tsx`) |
| A notification toggle switched twice in the browser | Both the row and the switch inside it handled the tap | Only the row handles the tap now (`rows.tsx`) |

## 2. Figma design and real photos

**Prompt** (summary of my messages): build the screens in Figma, then download photos from Magnific and use them in the design. Do not generate images with AI.

**Output:** an editable Figma file with components, light and dark color variables and the 20 screens. 23 stock photos replaced the first drawn illustrations, in Figma and in the app.

## 3. Redesign to the newest Telegram version

**Prompt** (summary of my message, sent with screenshots and a screen recording of Telegram on my phone): this is an old version of the Telegram design and I want the newest one. Look at the bottom menu, how the search field and the stories hide and appear on scroll, the group folders and other small details, and the animation when the theme changes.

**Output:** a floating bottom menu, a chat list header that folds on scroll, stories, chat folders, rounded cards, floating chat headers and message field, a black dark theme, and the circular theme animation.

**Problems found when the output was run, and the fixes made by the AI:**

| Problem | Cause | Fix |
| --- | --- | --- |
| An empty gap above the chats after creating a group | The list was at the top while its header was still folded | The header is set again when the screen gets focus (`04-ChatListScreen.tsx`) |
| The chat list lost its scroll position when changing tabs | Hidden tabs were removed from the layout | Hidden tabs are now transparent instead (`MainScreen.tsx`) |

## 4. One full prompt, its output, and how I used it

This is the exact text of the prompt behind section 7. I found the three bugs by using the app on my phone and recording it. I gave this prompt to Claude Code, which changed the code.

**Prompt:**

```text
Fix three bugs I found while testing on my phone (Expo Go, Android 12, 1080 px wide, three-button navigation). The causes are already investigated, so go straight to the files below. Don't read the rest of the project or the reference folder.

1. Profile grid shows 2 photos per row instead of 3
File: src/screens/MyProfileScreen.tsx
Cause: tile = (window.width - 4) / 3 fills the row exactly, so pixel rounding on the phone pushes the third photo to the next line.
Fix: always 3 per row on any screen width, 2 px gaps, no visible strip at the right edge. Don't rely on flexWrap with an exact width.

2. Chat header sometimes stops folding while the list scrolls
File: src/screens/04-ChatListScreen.tsx
Cause: the header reads lists[folder].scrollY. After a folder change, the old scrollY has no animated children left, so AnimatedWithChildren.__removeChild calls __detach and drops its native node. The memoized Animated.event of that list still writes to the old native tag. When I return to that folder, the list scrolls but the header stays still.
Fix: keep every list's scrollY attached for as long as its FolderList is mounted, for example with an invisible zero-size Animated.View in FolderList that uses list.scrollY in a transform. Explain why in a short comment. This cannot be reproduced in a browser, so don't try.

3. The strip behind the system buttons turns light
Files: src/components/AppHeader.tsx (HeaderMenu), src/components/SystemBars.tsx
What I see: in the dark theme the strip is transparent. It turns light as soon as the three-dot menu opens, and clears when it closes. After a theme change it turns light again and stays, until I leave the app and come back.
Cause of the first part: the menu is a <Modal>, a second Android window, and React Native gives it a light strip because app.json says userInterfaceStyle "light".
Likely cause of the second part: NavigationBar.setStyle switches contrast enforcement back on in Expo Go.
Fix:
- Draw the menu inside the app instead of in a <Modal>: a full-screen layer above everything, hosted near the root like NoticeProvider. Keep its look, position, animation, closing by a tap outside and by Android Back, and the theme animation that starts after it closes. It must not be blocked or clipped by the glass or the bottom menu, and must not appear in the picture taken for the theme animation.
- In SystemBars, when isRunningInExpoGo() is true, don't call NavigationBar.setStyle. Call Appearance.setColorScheme with the current look instead. Outside Expo Go keep setStyle.
I will test this part on my phone. Don't guess further than this.

Limits: no new packages, no other design changes, no extra test scripts. After each fix run npm run typecheck and commit. At the end do one quick browser check of the menu and the profile grid, and add these three bugs to docs/AI_LOG.md. Don't push to GitHub. Finish with a short summary in Arabic, and say plainly what you could not verify.
```

**Output:** three commits, one for each bug. For example, this is the main line of the second fix, added to `FolderList` in `04-ChatListScreen.tsx`:

```tsx
<Animated.View pointerEvents="none" collapsable={false} style={[styles.keeper, { transform: [{ translateY: list.scrollY }] }]} />
```

**How I used it:** I kept the changes and tested them again on my phone. The grid shows three photos in a row, and the header folds after every folder change. The strip behind the system buttons can still turn light after a theme change. That comes from Expo Go, so I left it.

## 5. Matching the look and motion of the real app

**Prompt** (summary of my written request, sent with frames from two recordings of Telegram on my phone): make the prototype match the real app in eight steps: frosted glass and transparent edges, the folding chat list header, sliding tabs, Contacts, Settings, Profile, a QR code screen, and a three-dot menu that grows out of its button. Keep the black theme and all 20 screens, add only the package `expo-blur`, and never copy personal data from the pictures.

**Output:** the eight steps, one commit for each. New files: `Glass.tsx`, `Notice.tsx`, `QrCodeScreen.tsx` and `withTransparentNavigationBar.js`. The screenshots of the changed screens were taken again.

**Problems found, and the fixes made by the AI:**

| Problem | Cause | Fix |
| --- | --- | --- |
| The `app.json` option for the strip behind the navigation buttons has no effect | This Expo version ignores `androidNavigationBar` | A small local config plugin sets the Android style (`plugins/withTransparentNavigationBar.js`) |
| The "Message" hint disappeared in the browser | The glass layers were drawn over the text field | The field is positioned above them (`Composer.tsx`) |
| Tapping a control outside the scope caused an error in the browser | `Keyboard.metrics` does not exist there | It is called only when it exists (`Notice.tsx`) |
| While the stories opened, some appeared in the middle of the title | They started near their final place | They start behind the travelling avatar (`Stories.tsx`) |
| Two very quick taps on the menu could leave the wrong page on screen (found by reading the code) | The second slide was skipped when the first had not moved yet | A slide always starts and replaces the one before it (`MainScreen.tsx`) |
| The name in the Profile header was pale | The fade of the header was drawn over it | The name is on a layer above the header (`MyProfileScreen.tsx`) |
| The shadow of the three-dot menu had its full size from the first frame | The shadow is not part of the growing card | It appears only when the card is nearly open (`AppHeader.tsx`) |

The steps were checked in a desktop browser at phone size. The blur on Android and the smoothness on a real phone still had to be tested by hand.

## 6. Corrections after the test on my phone

**Prompt** (summary of my written request, sent with frames that compare the app in Expo Go with Telegram on my phone): correct what is still different, in eight steps: darker and more transparent glass, the white strip behind the system buttons, swiping between folders and between tabs, story rings with seen and unseen parts, a story viewer that grows out of the ring, icons and logos, and black pages with dark cards. I gave the cause of the light glass, the target colors and the two logo files.

**Output:** the eight steps, one commit for each. New files: `SystemBars.tsx`, `FolderBar.tsx`, `StoryRing.tsx`, `DrawnIcons.tsx`, `StoryScreen.tsx` and `slider.ts`. New packages: `expo-navigation-bar`, `expo-system-ui` and `react-native-gesture-handler`. `expo-status-bar` was removed.

**Problems found, and the fixes made by the AI:**

| Problem | Cause | Fix |
| --- | --- | --- |
| Glass looked light gray in the dark theme (found by me on the phone) | The list behind it had no background, and `expo-blur` fills empty pixels with the white Android window | `GlassScene` puts an opaque page color under its content (`Glass.tsx`) |
| The glass of the bottom menu showed almost nothing | The fade at the end of the page was part of the picture that gets blurred | The fade is on its own layer now (`MainScreen.tsx`) |
| White strip behind the system buttons (found by me on the phone) | In Expo Go, any mounted `<StatusBar>` ends drawing behind the bars on Android 11 to 14. Found in the source code, not on a phone | No `<StatusBar>` is mounted. `SystemBars.tsx` sets the styles directly |
| The config plugin from section 5 was not needed | `expo-navigation-bar` has the same setting | `withTransparentNavigationBar.js` was deleted |
| Two quick swipes moved only one folder | The second swipe was measured from the unfinished slide | The way of the finger decides (`slider.ts`) |
| A swipe that stopped before the finger was lifted still changed the page in the browser | The gesture library keeps the last speed there | After 100 ms without movement the speed counts as zero (`slider.ts`) |
| After opening the header over a list near its end, the header could not fold again | There was not enough list left to scroll | The kept scroll position leaves room for it (`04-ChatListScreen.tsx`) |
| The new camera icon was invisible in the browser | It was drawn under its glass | It has a `View` around it (`04-ChatListScreen.tsx`) |
| Menus would have had the same color as the chat list | They used the card color, which is now the color of that page | They have their own color, `raised` (`theme.ts`) |

The steps were checked in a desktop browser at phone size, and the Android bundle was built without errors. The Android blur, the system buttons, the keyboard in the story viewer and the smoothness still had to be tested on the phone.

## 7. Three bugs found on my phone

**Prompt** (summary of my written request): fix three bugs that I found in Expo Go on Android 12. I gave the cause of each one and the fix I wanted, and asked for no new packages and no other design changes.

**Output:** one commit for each bug. New file: `Menu.tsx`.

| Problem | Cause | Fix |
| --- | --- | --- |
| The Profile grid showed two photos in a row instead of three | Three exact widths filled the row, so rounding to whole pixels pushed the third photo to the next line | Each row is its own `View` and its three photos share the width (`MyProfileScreen.tsx`) |
| The chat list header sometimes stopped folding after a folder change | The scroll value of a closed folder had no reader left, so it lost its native node, while the list still wrote to the old one | An invisible view in every list keeps reading its scroll value (`04-ChatListScreen.tsx`) |
| The strip behind the system buttons turned light while the three-dot menu was open | The menu was a `<Modal>`, a second Android window with a light strip | `MenuProvider` draws the menu inside the app, above everything (`Menu.tsx`, `App.tsx`) |
| The strip turned light again after a theme change and stayed light | Probably `NavigationBar.setStyle`, which switches the contrast strip back on in Expo Go | In Expo Go the look of the whole app is set with `Appearance.setColorScheme` instead (`SystemBars.tsx`) |

While moving the menu, the AI found in the source code of the gesture library that a swipe over a transparent layer reaches the page behind it. The menu is therefore outside `GestureHandlerRootView`.

The grid (five screen widths) and the menu (look, position, closing by a tap outside) were checked in a desktop browser. The rest was tested on my phone afterwards. The result is in section 4.
