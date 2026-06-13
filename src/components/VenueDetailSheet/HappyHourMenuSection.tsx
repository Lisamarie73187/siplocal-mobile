import { useState } from 'react'
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native'

import { useMenuPhotoUrls } from '@/hooks/useMenuPhotoUrls'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'

import { MenuPhotoLightbox } from './MenuPhotoLightbox'

export interface HappyHourMenuSectionProps {
  venueId: string
}

export function HappyHourMenuSection({ venueId }: HappyHourMenuSectionProps) {
  const { colors } = useTheme()
  const urls = useMenuPhotoUrls(venueId)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  if (urls.length === 0) return null

  return (
    <View style={[styles.section, { borderTopColor: colors.border }]}>
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>HAPPY HOUR MENU</Text>
      <FlatList
        data={urls}
        keyExtractor={(url, index) => `${url}-${index}`}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carouselContent}
        renderItem={({ item, index }) => (
          <Pressable
            onPress={() => setLightboxIndex(index)}
            accessibilityRole="button"
            accessibilityLabel={`View happy hour menu image ${index + 1} of ${urls.length}`}
          >
            <Image
              source={{ uri: item }}
              style={[styles.thumbnail, { backgroundColor: colors.muted }]}
              resizeMode="cover"
            />
          </Pressable>
        )}
      />

      <MenuPhotoLightbox
        visible={lightboxIndex !== null}
        imageUrls={urls}
        initialIndex={lightboxIndex ?? 0}
        onClose={() => setLightboxIndex(null)}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    borderTopWidth: 1,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  sectionLabel: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  carouselContent: {
    gap: spacing.sm,
  },
  thumbnail: {
    width: 240,
    height: 200,
    borderRadius: radius.lg,
  },
})
