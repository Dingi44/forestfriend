import { TREE_STAGE_IMAGES } from './TreeStageImages';

// Looks a user can pick for their tree. Images come from assets/images/tree-stages
// (prompts in PROMPTS.md there); run `npm run link-trees` after adding them.
// Stages without an image fall back to the stage icon.
export const TREE_STYLES = [
  { id: 'oak', name: 'Oak' },
  { id: 'cherry', name: 'Cherry Blossom' },
  { id: 'pine', name: 'Pine' },
  { id: 'bonsai', name: 'Bonsai' },
].map((s) => ({ ...s, images: TREE_STAGE_IMAGES[s.id] ?? null }));

export const getTreeStyle = (id) => TREE_STYLES.find((s) => s.id === id) ?? TREE_STYLES[0];
