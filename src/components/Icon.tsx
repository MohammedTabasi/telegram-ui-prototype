import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

/** One icon family for the whole app keeps line weight and size consistent. */
export const Icon = MaterialCommunityIcons;
export type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Only for the few symbols that the family above does not have in the right shape. */
export const Ionicon = Ionicons;
