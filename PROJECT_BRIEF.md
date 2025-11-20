
# **Project Brief: Gloriae Musica**

## **I. The Core Mandate: "Where Faith Meets Harmony"**

**Mission:** To forge a digital sanctuary for sacred music. The application, `Gloriae Musica`, must be a sophisticated, production-grade platform serving as a free, open-access digital archive for liturgical music sheets. It is a tribute to the vision of Sem. Eleandre John Del Rosario, designed to empower church choirs, musicians, and the faithful by bridging timeless tradition with flawless modern technology. The project must also serve as a place for spiritual contemplation, featuring AI-generated reflections inspired by Eleandre's book, "Kape’t Pandesal."

**The Crucible:** This project was not born from an easy path. It was forged in a crucible of trial and error, particularly in the meticulous and unforgiving domain of Firebase Security Rules. The final architecture stands as a testament to persistence and a relentless pursuit of correctness. Every function, every component, and every line of code has been battle-tested to ensure it is not just functional, but **resilient and correct**.

## **II. The Aesthetic & User Experience: "Celestial Futurism"**

**Inspiration:** The visual identity is directly inspired by the stunning, high-end aesthetic of `cineby.gd`. It must evoke a sense of the cosmic, the divine, and the technologically advanced—a "celestial futurism".

*   **Color Architecture:**
    *   **Background:** A deep, near-infinite space blue (`hsl(222 84% 5%)`) that creates a sense of reverence and focus.
    *   **Primary/Accent:** A vibrant, energetic cyan (`hsl(180 100% 50%)`) that cuts through the darkness, representing divinity and light. It is used for all interactive elements, calls-to-action, and highlights, often enhanced with a subtle `hover:shadow-[0_0_20px_hsl(var(--primary))]` to give it a signature "glow".
*   **Typographical System:**
    *   **Headlines (`Orbitron` font):** A bold, geometric, and futuristic font that gives the application a strong, modern identity. It is used for all major titles and branding.
    *   **Body (`Exo 2` font):** A clean, elegant, and highly legible sans-serif for all descriptive text, ensuring a comfortable reading experience.
*   **Dynamic UI & Animation:**
    *   **`StarfieldBackground`:** A persistent, subtly animated starfield that provides a parallax effect, giving the application depth and a feeling of navigating a celestial space.
    *   **`ScrollReveal`:** All major content blocks and UI elements must fade in and gently slide up as the user scrolls into view. This creates a graceful, guided discovery of the content, making the experience feel fluid and alive.

## **III. Detailed Functional Breakdown: How It Works**

### **1. Authentication & User Identity (The Gates)**

The entire system is built on Firebase Authentication, providing a secure and seamless identity layer.

*   **`AuthForm` Component:** A master component that dynamically adapts for `login`, `signup`, and `admin-login` modes. It handles email/password flows, including validation via `zod`. Crucially, it also manages the Google social login `signInWithRedirect` flow, ensuring a smooth user experience even after being redirected back from Google.
*   **`AuthGuard` Component:** A high-level guardian for routes. It checks for a user session and, for admin routes, verifies the user's email against a hard-coded list of administrators. It provides a fluid loading state and redirects unauthorized users with a clear toast notification, preventing access flicker.
*   **User Document Creation:** Upon a user's first successful login (either social or password), a document is created in the `/users/{userId}` collection. This document stores their `displayName`, `email`, and `createdAt` timestamp, forming the foundation for user-specific features like notifications.

### **2. The Music Library (The Archive)**

This is the core user-facing feature, allowing unrestricted access to the music archive.

*   **`MusicLibrary` Component:** This component orchestrates the display of the entire collection. It uses the `useCollection` hook to get a real-time stream of data from the `music_sheets` collection.
*   **Filtering Logic:** The library's power lies in its multi-faceted filtering.
    *   **Search Input:** A user can type a title or composer. The filtering logic is smart: it matches against *both* the full search term and an ordered, character-by-character search (e.g., "anm crst" would match "Anima Christi"). This provides an intuitive and powerful discovery mechanism.
    *   **Category `Select`:** A dropdown dynamically populated from the `categories` collection in Firestore allows users to narrow the results.
*   **`MusicCard` Component:** Each song is rendered as a visually appealing card, featuring a thumbnail, the song's category as a `Badge`, title, composer, and a prominent "Download" button. It also includes a "New" badge for songs added in the last 7 days, calculated using `date-fns`.

### **3. Admin Panel (The Control Room)**

A secure, multi-functional dashboard for complete control over the application's content.

*   **Tabbed Interface:** The dashboard is organized into logical tabs for `Manage Songs`, `Upload New Song`, `Manage Categories`, `Song Requests`, and `User Management`.
*   **`SongTable` & `UploadSheetForm`:** The heart of content management. Admins can upload new PDF/image files. This process:
    1.  Uploads the file to Firebase Storage.
    2.  Gets the public `downloadURL`.
    3.  Creates a new document in the `music_sheets` Firestore collection with all the song's metadata and the URL. This action automatically triggers the notification Cloud Function.
*   **`SongRequestTable`:** This table uses `useCollection` to display a real-time list of all documents in the `song_requests` collection. Admins can see who requested what, mark requests as `completed` (which updates the document in Firestore), or delete them.
*   **Firebase Integration:** Every write operation (create, update, delete) in the admin panel is wrapped in robust error handling. Instead of generic `try/catch` blocks, it uses a centralized `errorEmitter` to throw a `FirestorePermissionError`. This provides rich, contextual error messages during development, a lesson learned the hard way.

### **4. Notifications System (The Beacon)**

A proactive system to keep users engaged.

*   **`NotificationBell` Component:** Resides in the header. It subscribes to the `/users/{userId}/notifications` subcollection for the currently logged-in user. It displays a glowing badge if there are any unread notifications.
*   **`sendNotificationOnNewSong` Cloud Function:** This is the most robust part of the system.
    *   **Trigger:** It is an `on-create` Firestore trigger that runs automatically every time a new document is added to `/music_sheets`.
    *   **Logic:** It fetches a list of *all* documents in the `users` collection. It then performs a batched write, creating a new notification document for every single user, informing them of the new song. This is a scalable, server-authoritative approach.

### **5. AI-Powered Reflection (The Oracle)**

*   **`generateInspirationalQuote` Flow:** A Genkit server-side flow that calls the Gemini model.
*   **Prompt Engineering:** The prompt is carefully engineered to instruct the AI to act as a "Catholic priest offering spiritual guidance," generating quotes in the style of "Kape’t Pandesal" that are concise and reflective.
*   **`InspirationalQuote` Component:** This client-side component calls the flow and displays the quote, with an elegant skeleton loader to handle the asynchronous nature of the AI call.

### **IV. The Foundation: Security & Architecture**

**Firestore Security Rules (`firestore.rules`):**
This is the most critical, battle-hardened component of the application. The rules are now **declarative, secure, and correct**.
*   **`isAdmin()` function:** A single, clear function checks if the requesting user's email is in the admin list.
*   **Collection vs. Document Rules:** The rules now correctly distinguish between permissions on entire collections (`allow list`) and individual documents (`allow get, write`). This was the root cause of previous failures and is now definitively fixed.
*   **`song_requests`:** Admins can `read` (get/list), `update`, `delete`. Any authenticated user can `create`.
*   **`notifications`:** A user can `read` (get/list) and `delete` documents **only** within their own subcollection (`if request.auth.uid == userId`). This rule is the key to the notification bell's functionality.
*   **Public and Admin Content:** `music_sheets` and `categories` are readable by all authenticated users but writable only by admins.
