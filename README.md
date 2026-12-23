# North Star Bakery — Touchstone 4

The four-page North Star Bakery site from Touchstone 3 now adds JavaScript to the Products and Contact & Preorders pages. All previous navigation and media remain in place. The site uses a shared stylesheet and mobile-first layout.

## Run and test
Extract the ZIP and keep all files and the media folder together. Serve the folder over HTTP (for example, use an IDE's Live Preview extension or run `python -m http.server 8000` in the extracted folder, then visit `http://localhost:8000`). Open Products, save a favorite, choose a category, reload, and confirm both preferences remain. Follow Use favorites in a preorder to verify the request fields are prefilled. Submit with a missing name, malformed email, missing pickup date or short details to see inline errors; then correct them and submit again.

Only the product IDs and filter preference are saved in localStorage. Name, email, and allergy notes are not stored. The form is a demo and does not send an order or message to a backend. Use sample details to test it.

## Repository and submission
Upload the entire extracted project to your existing North Star Bakery GitHub repository (or create a public North Star Bakery repository if you do not have one). Commit the files, including media. Enable GitHub Pages under Settings → Pages with the main branch/root folder, or use the course-approved IDE preview. Verify both links open without signing in. Insert the public repository URL and working preview into the Touchstone 4 Word template, and submit the completed template.
