# VEMT — editorial site and Pages CMS

The illustrated, bilingual VEMT design is now editable without touching code. The four sample projects are explicitly marked as concepts, and the original Latvian jokes are retained.

## Edit it

1. Open https://app.pagescms.org/ and sign in with GitHub.
2. Choose `Asalihar/vemt` and the branch containing this redesign (`vemt-editorial-cms` for review; `main` after merge).
3. Open **Homepage**, **About VEMT**, **Contact** or **Project archive**.
4. Edit the fields and save. Use the Media area to upload images. Add or reorder project entries via Project archive. Set Entry type to Project for real published work.
5. English fields may be left blank to reuse Latvian text. Keep at most one project marked featured; otherwise the first featured entry is used.

Pages CMS edits the content and commits it to the selected GitHub branch. It is a visual content editor, not a drag-and-drop layout builder.

## See it online

GitHub Pages serves the configured publishing branch. Review the pull request before merging it into the publishing branch; if that is `main`, saving content on `main` will trigger the next GitHub Pages deployment. Do not publish private information: the repository is public, including unpublished archive entries. The existing CNAME/domain configuration is unchanged.

The original /kas.html, /kontakti.html and /arhivs.html paths redirect to the corresponding section of the redesigned site.

The contact joke is displayed as a joke, with an emergency-only note for 112. Put real contact links in Actual contact details.
