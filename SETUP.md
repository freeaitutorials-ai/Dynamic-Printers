# Turn on the staff login (about 10 minutes)

1. Create a free project at https://supabase.com (any name, choose a region close to you).
2. In the project: SQL Editor > New query. Paste everything from setup.sql and click Run.
3. Project Settings > API: copy the Project URL and the anon public key into config.js.
4. Authentication > URL Configuration: set Site URL to your website address (for example your GitHub Pages link).
5. Optional: Authentication > Providers > Email: turn off "Confirm email" if you want staff to sign in right after signing up.
6. Upload the whole folder (index.html, config.js, portal.js, images, setup.sql) to GitHub.
7. Open your site, click Staff login > Create account with freeaitutorials@gmail.com.
8. Back in the SQL Editor, run the last line of setup.sql (the "update ... role='owner'" line). Sign out and back in. You are now the owner and can approve staff.

Staff then create their own accounts and you approve them from the portal.
