# Texture sources and reproduction

The guide embeds [CC0 material scans and a panorama from Poly Haven](https://polyhaven.com/license). The [Via Sacra approach](https://pazzadiroma.blogspot.com/2020/06/san-bonaventura-al-palatino.html) and the photographs in the [Palatine](../../docs/palatine-photos.md), [western Forum](../../docs/western-forum-photos.md), [eastern Forum](../../docs/eastern-forum-photos.md) and [entrance](../../docs/approach-photos.md) notes are visual references only. The materials approximate the surfaces in those photographs.

The [bake script](../../scripts/bake-textures.mjs) combines the fine courses of Church Bricks with pitted stone and weathering, adds mineral variation to marble and paving, and makes separate turf, leaf and bark textures. Matching OpenGL normal maps follow the primary scan of each relief surface. No source photos are downloaded on the phone.

To regenerate the WebPs from the project root, run `node scripts/bake-textures.mjs /tmp/forum-material-cache` with Node, curl, FFmpeg and cwebp installed. This optional command downloads missing source scans, then overwrites the generated textures. Run `npm run build` and `npm test` after baking. Ordinary builds use the committed assets.

## Source photographs

- [Church Bricks 03](https://polyhaven.com/a/church_bricks_03) by Rob Tuytel
- [Rock Pitted Mossy](https://polyhaven.com/a/rock_pitted_mossy) by Dimitrios Savva and Rico Cilliers
- [Broken Brick Wall](https://polyhaven.com/a/broken_brick_wall) by Amal Kumar
- [Sandstone Blocks 05](https://polyhaven.com/a/sandstone_blocks_05) by Rob Tuytel
- [Sandstone Cracks](https://polyhaven.com/a/sandstone_cracks) by Rob Tuytel
- [Mossy Sandstone](https://polyhaven.com/a/mossy_sandstone) by Dimitrios Savva
- [Marble Rock 01](https://polyhaven.com/a/marble_rock_01) by Amal Kumar
- [Rock Face 03](https://polyhaven.com/a/rock_face_03) by Dario Barresi and Rico Cilliers
- [Large Sandstone Blocks 01](https://polyhaven.com/a/large_sandstone_blocks_01) by Rob Tuytel
- [Cobblestone Floor 03](https://polyhaven.com/a/cobblestone_floor_03) by Rob Tuytel
- [Grass Path 3](https://polyhaven.com/a/grass_path_3) by Rob Tuytel
- [Clay Roof Tiles 02](https://polyhaven.com/a/clay_roof_tiles_02) by Amal Kumar
- [Grass Ground](https://polyhaven.com/a/grass_ground) by Charlotte Baglioni
- [Leafy Grass](https://polyhaven.com/a/leafy_grass) by Charlotte Baglioni
- [Sparse Grass](https://polyhaven.com/a/sparse_grass) by Amal Kumar
- [Gravelly Sand](https://polyhaven.com/a/gravelly_sand) by Dario Barresi
- [Grass Path 2](https://polyhaven.com/a/grass_path_2) by Rob Tuytel
- [Forest Leaves 03](https://polyhaven.com/a/forest_leaves_03) by Rob Tuytel and Dimitrios Savva
- [Pine Bark](https://polyhaven.com/a/pine_bark) by Dimitrios Savva
- [Sunflowers (Pure Sky)](https://polyhaven.com/a/sunflowers_puresky) by Sergej Majboroda and Jarod Guest
