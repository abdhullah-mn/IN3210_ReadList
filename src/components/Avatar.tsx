import { useEffect, useMemo, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../theme/ThemeProvider';
import { fontFamilies, type ThemeColors } from '../theme/tokens';

interface AvatarProps {
  imageUri?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  size?: number;
  accessibilityLabel?: string;
}

export function Avatar({
  imageUri,
  firstName,
  lastName,
  size = 52,
  accessibilityLabel = 'Profile picture',
}: AvatarProps) {
  const { theme } = useAppTheme();
  const [imageFailed, setImageFailed] = useState(false);
  const styles = useMemo(() => createStyles(theme.colors), [theme]);
  const sizeStyle = { width: size, height: size, borderRadius: size / 2 };

  useEffect(() => setImageFailed(false), [imageUri]);

  const initials =
    `${firstName?.trim().charAt(0) ?? ''}${
      lastName?.trim().charAt(0) ?? ''
    }`.toUpperCase() || 'R';
  const initialsStyle = { fontSize: size * 0.34 };

  if (imageUri && !imageFailed) {
    return (
      <Image
        accessibilityLabel={accessibilityLabel}
        onError={() => setImageFailed(true)}
        resizeMode="cover"
        source={{ uri: imageUri }}
        style={[styles.avatar, sizeStyle]}
      />
    );
  }

  return (
    <View
      accessibilityLabel={`${accessibilityLabel}, ${initials}`}
      accessibilityRole="image"
      style={[styles.avatar, styles.fallback, sizeStyle]}
    >
      <Text style={[styles.initials, initialsStyle]}>{initials}</Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    avatar: {
      borderWidth: 2,
      borderColor: colors.accentSoft,
      backgroundColor: colors.surfaceMuted,
    },
    fallback: { alignItems: 'center', justifyContent: 'center' },
    initials: {
      color: colors.primary,
      fontFamily: fontFamilies.display,
      fontWeight: '700',
    },
  });
}
