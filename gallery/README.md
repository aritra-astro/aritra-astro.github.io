# Adding a personal album

Use one subfolder per album. A file named `gallery/Observing Nights/First light.jpg` appears under **Observing Nights** with the caption **First light**. Use at least one photo in a new folder. For an existing album, add files in a folder with the same name. The two original collections use `Deep sky` and `Solar system`.

From a phone, open **gallery** in the GitHub repository. Choose **Add file → Create new file** and type `Observing Nights/README.md`. Put a short description in the file and commit. Open that folder, choose **Add file → Upload files**, select your images, and commit. The description file is optional if uploading a folder from a computer. Only the photos appear as thumbnails.

Use JPG, JPEG, PNG, WebP or AVIF. The album reads images directly inside each album folder. Subfolders inside albums are ignored. Spaces, hyphens and underscores display as spaces. The first image in alphabetical order is the cover of a new album.

Use a web-sized copy of each photo. Jekyll copies these files as supplied. For quick loading, aim for around 1,600 pixels on the longest side and a few hundred KB per image. Check location data and permissions before posting. Anything uploaded to a public repository is public, including files that are not shown on the webpage.

The six original pictures keep their scientific descriptions, thumbnails and credits in `_data/photos.yml`. To credit an image from another photographer, use that format and keep the file in `images/` instead of adding an automatic gallery entry.
