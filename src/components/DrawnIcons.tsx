/** Two icons that no icon font has in the shape of Telegram. */
import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

/** Round speech bubble with a small tail and a plus cut out in the color of the button. */
export function NewMessageIcon({ size, color, plusColor }: { size: number; color: string; plusColor: string }) {
  return (
    <Svg width={size} height={size} viewBox="-12 -12 24 24">
      <Circle r={11.4} fill={color} />
      <Path d="M-10.6 4L-11.4 9.4Q-11.6 11.5 -9.6 11.3L-4 10.5Z" fill={color} />
      <Path d="M0 -5V5M-5 0H5" stroke={plusColor} strokeWidth={2.5} strokeLinecap="round" />
    </Svg>
  );
}

/** Camera with thin lines and very round corners. */
export function CameraIcon({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.9} strokeLinejoin="round">
      <Path d="M8.2 5.1C8.6 4.4 9.3 4 10.1 4H13.9C14.7 4 15.4 4.4 15.8 5.1L16.1 5.7C16.4 6.2 16.9 6.6 17.5 6.7C19.8 7 21.1 8.6 21.1 11V15.3C21.1 18.3 19.5 19.9 16.6 19.9H7.4C4.5 19.9 2.9 18.3 2.9 15.3V11C2.9 8.6 4.2 7 6.5 6.7C7.1 6.6 7.6 6.2 7.9 5.7Z" />
      <Circle cx={12} cy={13} r={3.6} />
    </Svg>
  );
}
