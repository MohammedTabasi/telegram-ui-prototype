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
