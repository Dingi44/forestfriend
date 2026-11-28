import React from 'react';
import { Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { TREE_STAGES } from '@/context/GameContext';
import { getTreeStyle } from '@/constants/TreeStyles';
import { T } from '@/constants/Theme';

// The user's tree at a given stage, in their chosen style
export default function TreeArt({ styleId, stageIndex, size, style }) {
  const image = getTreeStyle(styleId).images?.[stageIndex];
  if (image) {
    return <Image source={image} style={[{ width: size, height: size, borderRadius: size * 0.12 }, style]} />;
  }
  return <MaterialCommunityIcons name={TREE_STAGES[stageIndex].icon} size={size} color={T.lime} style={style} />;
}
