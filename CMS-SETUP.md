# Editing VEMT without code

The website remains ordinary HTML, CSS and JavaScript hosted on GitHub Pages. Pages CMS saves the text and uploaded pictures in this repository. No theme, database, or new hosting service is required.

## Set up the editor once

1. Open [Pages CMS](https://app.pagescms.org/) and sign in with GitHub.
2. Install the Pages CMS GitHub app and grant it access to **Asalihar/vemt only**.
3. Choose the VEMT repository. While this branch is under review, select **vemt-cms-setup**. Once it is merged into main, choose **main** instead.
4. The dashboard reads the configuration automatically from `.pages.yml`. Open Homepage, About VEMT, Contact, or Project archive.

## Update VEMT

- Edit the text or insert pictures in the visual editor, then Save.
- In Project archive, add an item, choose a category, upload an optional cover image, and write the story. You can add a link to YouTube, Vimeo, Spotify, or another project.
- Toggle Show on the website if you want to hide a project. **This repository is public, so hidden content is still visible to anyone reading the source files.**
- Use the Media area for pictures. Prefer reasonably sized JPEG, PNG or WebP images. Host large audio and video files on a media platform and paste their links instead.
- Changes saved on `main` are published automatically once GitHub Pages finishes deploying. Changes saved on the review branch do not affect the live website.

The original VEMT logo and stylesheet were retained. The archive starts empty. The contact page has a neutral placeholder until real contact details are chosen.
