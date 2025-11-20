# **App Name**: Gloriae Musica

## Core Features:

- User Authentication: Allow users to create accounts, log in, and log out securely using Firebase Authentication.
- Music Sheet Library: Display music sheets categorized (Entrance, Offertory, etc.) with title, composer, and thumbnail. Enable users to download sheets.
- Admin Panel: Provide an admin interface (protected by Firebase Authentication roles) to upload new music sheets, add song info (title, category, composer, description), edit, or delete songs. Admin password: Admin123!
- Firebase Storage Integration: Use Firebase Storage to store and serve music sheet files (PDF/image).
- Firestore Database: Store all song details (title, category, description, file URL) in Firestore. Admin roles defined in Firestore (use user_roles collection).
- Search and Filter: Implement a search and filter bar with animated dropdowns for easy navigation of music sheets.
- Personal Reflection: Display a quote from Eleandre's book to spark contemplation using a LLM as a tool.

## Style Guidelines:

- Primary color: Deep indigo (#4B0082) to evoke a sense of reverence and spirituality.
- Background color: Desaturated navy (#1A237E) for a dark, celestial feel, creating depth and focus.
- Accent color: Golden yellow (#FFD700) to represent divinity and light, providing highlights and call-to-actions that stand out.
- Body font: 'Poppins', a geometric sans-serif, for a modern and clean reading experience.
- Font for logo: 'Horizon' (or similar), a bold and futuristic font for the logo to reflect modernity, similar to Apple's typography. Note: currently only Google Fonts are supported.
- Incorporate custom logo that integrates a G-clef within 'Gloriae Musica.' Add soft glow animation on hover.
- Use a minimalist layout with a galaxy-inspired parallax background (stars subtly moving) for an immersive experience.
- Apply smooth fade-ins, sliding transitions (Framer Motion or GSAP-like), and glowing hover effects. Parallax scroll for hero image. Text appears on scroll.  Ensure all pages are fully responsive.