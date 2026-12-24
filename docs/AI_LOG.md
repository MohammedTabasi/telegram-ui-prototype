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

## 4. My own prompt and changes

<!-- To complete: paste a prompt you wrote, its output, and what you kept or changed. -->

**Prompt:**

**Output:**

**What I changed and why:**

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
