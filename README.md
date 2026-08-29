# Rangpur Girls' School Hub

Act as an Expert Full-Stack Web Developer and UI/UX Designer.

I need you to build a highly modern, dynamic, and multi-page school management website for "Rangpur Government Girls' High School". The tech stack should be HTML5, modern CSS3/Tailwind CSS, and JavaScript. For the dynamic Admin Panel and database functionalities, use JavaScript localStorage (for a fully working frontend prototype) or suggest a lightweight Firebase integration.

CRITICAL INSTRUCTION FOR CONTENT: Even though this prompt is in English, ALL the visible content, text, headings, and menus on the frontend website MUST be in pure BENGALI. Use real data related to "Rangpur Government Girls' High School" (Established: 1876, EIIN: 127380).

1. Multi-Page Architecture: Instead of a single landing page, create separate HTML files with a shared responsive navigation bar and footer:

index.html (Home)

about.html (About Us - History, Headmaster's Message)

academics.html (Routine, Syllabus, Facilities)

notice.html (Dynamic Notice Board)

results.html (Student Result Portal)

admin-login.html & admin-dashboard.html (Admin Panel)

2. Design & UI/UX Guidelines:

Keep the premium aesthetics: Glassmorphism, smooth scroll, hover animations, soft box-shadows, and a Dark/Light mode toggle.

Color palette: Royal Blue, Teal, and Off-white (professional and elegant).

3. Frontend Features (Bengali Content):

Header & Footer: Shared across all pages. The footer must have a discreet/hidden "এডমিন প্যানেল" (Admin Panel) link at the very bottom.

Home Page: Hero section with a background slider, a scrolling marquee for breaking news, and quick links.

Result Page (results.html): A form where students input their Class, Section, and Roll Number to search and view their results.

4. The Admin Panel & Dynamic CMS (Crucial Part):

Authentication: admin-login.html must have a secure password gate.

Admin Dashboard (admin-dashboard.html): Once logged in, the admin should see a dashboard with the following capabilities:

Content Management: Forms to edit the Headmaster's message, school history, and homepage text. (Connect these to update the DOM dynamically).

Media Management: An option to change slider images and gallery photos (using image URLs or base64 uploads).

Notice Board Manager: Add, edit, or delete notices (Title, Date, PDF link).

Result Publisher: A form to upload or input student results (Name, Roll, Marks/GPA) so that students can search for it on the results.html page.

Logic: Write the JavaScript code so that the Admin Dashboard saves data to localStorage. The frontend pages (Home, About, Notice, Results) must fetch and display data from this localStorage on page load.

Please provide the complete folder structure, HTML for the main pages, CSS styling, and the crucial JavaScript files (frontend.js for fetching data and admin.js for the CMS logic). Make it a highly professional, ready-to-deploy prototype.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://rggs-bangla-portal.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/eebd38bd-918a-49dc-b237-46af95cd1ff2).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
