// Shared set landmarks (metres, real scale) for the world (main.js) and the story. +y up.
// One set: a generic 1970s university library copy corner, 10 x 8 x 3.2 m (x -5..5, z -4.2..3.8). Back wall z -4.2.
export const LIB = [0, 0, 0];
export const at = (O, x, y, z) => [O[0] + x, O[1] + y, O[2] + z];
export const B_ = {
  cop: at(LIB, -0.55, 0, -3.55),        // copier body centre on the floor (1.25 x 0.93 x 0.74; front face z -3.18, platen top y .93)
  board: at(LIB, -2.75, 1.9, -4.16),    // SAID YES board on the back wall (1.3 w x 1.9 h)
  stack: at(LIB, 2.75, 0, -1.55),        // freestanding double-sided book stack along z (1.8 long, 2.0 high)
  table: at(LIB, -2.7, 0, 1.7),           // reading table with green lamps
  catalog: at(LIB, 1.25, 0, -3.92),      // card catalog against the back wall
  subj0: at(LIB, -0.85, 0, -2.66),       // the woman at the copier
  cut0: at(LIB, -0.3, 0, -2.0),         // frame 0: the line-cutter leaning in
  q: [at(LIB, 0.08, 0, -2.92), at(LIB, 0.5, 0, -3.06), at(LIB, 0.92, 0, -3.16)],
};
