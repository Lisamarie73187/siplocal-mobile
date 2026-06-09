import { X } from 'lucide-react-native'
import { useState } from 'react'
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native'

import { useMenuPhotoUrl } from '@/hooks/useMenuPhotoUrl'
import { colors, fonts, radius, spacing } from '@/theme/tokens'

export interface HappyHourMenuSectionProps {
  venueId: string
}

export function HappyHourMenuSection({ venueId }: HappyHourMenuSectionProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const url = useMenuPhotoUrl(venueId)

  if (!url) return null

  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>HAPPY HOUR MENU</Text>
      <Pressable
        onPress={() => setLightboxOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="View happy hour menu image"
      >
        <Image source={{ uri: url }} style={styles.thumbnail} resizeMode="cover" />
      </Pressable>

      <Modal
        visible={lightboxOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLightboxOpen(false)}
      >
        <Pressable
          style={styles.lightboxBackdrop}
          onPress={() => setLightboxOpen(false)}
          accessibilityRole="button"
          accessibilityLabel="Close menu image"
        >
          <Image source={{ uri: url }} style={styles.lightboxImage} resizeMode="contain" />
          <Pressable
            style={styles.closeButton}
            onPress={() => setLightboxOpen(false)}
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={8}
          >
            <X size={20} color="#FFFFFF" strokeWidth={2.5} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  sectionLabel: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.mutedForeground,
  },
  thumbnail: {
    width: '100%',
    height: 200,
    borderRadius: radius.lg,
    backgroundColor: colors.muted,
  },
  lightboxBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lightboxImage: {
    width: '100%',
    height: '100%',
  },
  closeButton: {
    position: 'absolute',
    top: 52,
    right: spacing.lg,
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
})
