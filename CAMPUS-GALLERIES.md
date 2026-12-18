# Campus galleries

University pages read their photos and attribution from `src/data/campus-gallery.json`. Photos are stored under `assets/campuses/<university-key>/`.

To add a photo, use an image with permission for the intended use. Record its source page, creator, license name and license URL. The gallery shows credits and links to the source and license. Update the modification note in the renderer if the image processing changes. Keep images reasonably sized for mobile connections.

Run `npm run build` and `npm test` to check the galleries. The first photo in each university's list is the featured image. The list order controls the viewer and thumbnails.
