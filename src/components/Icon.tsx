import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

/** One icon family for the whole app keeps line weight and size consistent. */
export const Icon = MaterialCommunityIcons;
export type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];
